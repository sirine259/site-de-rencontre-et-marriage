import { Injectable, NgZone } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { StompService, SignalingMessage } from './stomp.service';

export type CallDirection = 'outgoing' | 'incoming';
export type CallStatus = 'idle' | 'calling' | 'ringing' | 'connected' | 'ended' | 'rejected' | 'busy';

export interface CallState {
  status: CallStatus;
  direction: CallDirection;
  peerId: number;
  peerName: string;
  isVideo: boolean;
  localStream?: MediaStream;
  remoteStream?: MediaStream;
}

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ]
};

@Injectable({ providedIn: 'root' })
export class CallService {
  private peerConnection: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private callState = new Subject<CallState>();
  private _currentState: CallState = { status: 'idle', direction: 'outgoing', peerId: 0, peerName: '', isVideo: false };

  constructor(
    private stomp: StompService,
    private zone: NgZone
  ) {
    this.stomp.onCallSignal.subscribe(msg => this.handleSignal(msg));
  }

  get state$(): Observable<CallState> {
    return this.callState.asObservable();
  }

  get currentState(): CallState {
    return this._currentState;
  }

  async startCall(peerId: number, peerName: string, isVideo: boolean): Promise<void> {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: isVideo,
        audio: true,
      });
      this.updateState({ status: 'calling', direction: 'outgoing', peerId, peerName, isVideo, localStream: this.localStream });
      await this.createPeerConnection();
      this.localStream.getTracks().forEach(track => {
        this.peerConnection!.addTrack(track, this.localStream!);
      });
      const offer = await this.peerConnection!.createOffer();
      await this.peerConnection!.setLocalDescription(offer);
      this.stomp.send('/app/call.offer', {
        type: 'offer',
        fromUserId: this.getUserId(),
        fromUserName: this.getUserName(),
        targetUserId: peerId,
        isVideo: isVideo,
        sdp: JSON.stringify(offer),
      });
    } catch (err) {
      console.error('startCall error', err);
      this.cleanup();
    }
  }

  async answerCall(isVideo: boolean): Promise<void> {
    if (!this._currentState.peerId) return;
    if (!this.peerConnection) {
      this.rejectCall();
      return;
    }
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: isVideo,
        audio: true,
      });
      this.localStream.getTracks().forEach(track => {
        this.peerConnection!.addTrack(track, this.localStream!);
      });
      const answer = await this.peerConnection!.createAnswer();
      await this.peerConnection!.setLocalDescription(answer);
      this.updateState({ status: 'connected', isVideo, localStream: this.localStream });
      this.stomp.send('/app/call.answer', {
        type: 'answer',
        fromUserId: this.getUserId(),
        fromUserName: this.getUserName(),
        targetUserId: this._currentState.peerId,
        sdp: JSON.stringify(answer),
      });
    } catch (err) {
      console.error('answerCall error', err);
      this.rejectCall();
    }
  }

  rejectCall(): void {
    if (this._currentState.peerId) {
      this.stomp.send('/app/call.reject', {
        type: 'reject',
        fromUserId: this.getUserId(),
        fromUserName: this.getUserName(),
        targetUserId: this._currentState.peerId,
      });
    }
    this.cleanup();
    this.updateState({ status: 'idle', direction: 'outgoing', peerId: 0, peerName: '', isVideo: false });
  }

  endCall(): void {
    if (this._currentState.peerId && this._currentState.status === 'connected') {
      this.stomp.send('/app/call.end', {
        type: 'end',
        fromUserId: this.getUserId(),
        fromUserName: this.getUserName(),
        targetUserId: this._currentState.peerId,
      });
    }
    this.cleanup();
    this.updateState({ status: 'idle', direction: 'outgoing', peerId: 0, peerName: '', isVideo: false });
  }

  toggleMic(): void {
    if (this.localStream) {
      const audioTrack = this.localStream.getAudioTracks()[0];
      if (audioTrack) audioTrack.enabled = !audioTrack.enabled;
    }
  }

  toggleCamera(): void {
    if (this.localStream) {
      const videoTrack = this.localStream.getVideoTracks()[0];
      if (videoTrack) videoTrack.enabled = !videoTrack.enabled;
    }
  }

  get micEnabled(): boolean {
    return this.localStream?.getAudioTracks()[0]?.enabled ?? false;
  }

  get cameraEnabled(): boolean {
    return this.localStream?.getVideoTracks()[0]?.enabled ?? false;
  }

  private async handleSignal(msg: SignalingMessage): Promise<void> {
    this.zone.run(async () => {
      switch (msg.type) {
        case 'offer':
          await this.handleOffer(msg);
          break;
        case 'answer':
          await this.handleAnswer(msg);
          break;
        case 'accepted':
          this.handleAccepted(msg);
          break;
        case 'ice-candidate':
          await this.handleIceCandidate(msg);
          break;
        case 'end':
        case 'reject':
          this.handleRemoteEnd(msg);
          break;
        case 'busy':
          this.handleBusy(msg);
          break;
      }
    });
  }

  private async handleOffer(msg: SignalingMessage): Promise<void> {
    this.updateState({
      status: 'ringing',
      direction: 'incoming',
      peerId: msg.fromUserId,
      peerName: msg.fromUserName,
      isVideo: msg.isVideo ?? false,
    });
    const sdp = JSON.parse(msg.sdp!);
    await this.createPeerConnection();
    await this.peerConnection!.setRemoteDescription(new RTCSessionDescription(sdp));
  }

  private async handleAnswer(msg: SignalingMessage): Promise<void> {
    if (!this.peerConnection) return;
    const sdp = JSON.parse(msg.sdp!);
    await this.peerConnection.setRemoteDescription(new RTCSessionDescription(sdp));
    this.updateState({ status: 'connected' });
  }

  private async handleIceCandidate(msg: SignalingMessage): Promise<void> {
    if (!this.peerConnection) return;
    try {
      await this.peerConnection.addIceCandidate(new RTCIceCandidate({
        candidate: msg.candidate,
        sdpMLineIndex: msg.sdpMLineIndex,
        sdpMid: msg.sdpMid,
      }));
    } catch (e) {
      console.error('addIceCandidate error', e);
    }
  }

  private handleBusy(msg: SignalingMessage): void {
    this.cleanup();
    this.updateState({
      status: 'busy',
      direction: 'outgoing',
      peerId: msg.fromUserId,
      peerName: msg.fromUserName,
      isVideo: false,
    });
    setTimeout(() => this.updateState({ status: 'idle', direction: 'outgoing', peerId: 0, peerName: '', isVideo: false }), 3000);
  }

  private handleAccepted(msg: SignalingMessage): void {
    this.updateState({ status: 'connected' });
  }

  private handleRemoteEnd(msg: SignalingMessage): void {
    if (this._currentState.status === 'connected' || this._currentState.status === 'ringing' || this._currentState.status === 'calling') {
      const isRejected = msg.type === 'reject';
      this.cleanup();
      this.updateState({ status: isRejected ? 'rejected' : 'ended', direction: 'incoming', peerId: 0, peerName: '', isVideo: false });
      setTimeout(() => this.updateState({ status: 'idle', direction: 'incoming', peerId: 0, peerName: '', isVideo: false }), 2000);
    }
  }

  private createPeerConnection(): Promise<void> {
    return new Promise((resolve) => {
      this.peerConnection = new RTCPeerConnection(ICE_SERVERS);
      this.peerConnection.onicecandidate = (event) => {
        if (event.candidate && this._currentState.peerId) {
          this.stomp.send('/app/call.ice-candidate', {
            type: 'ice-candidate',
            fromUserId: this.getUserId(),
            fromUserName: this.getUserName(),
            targetUserId: this._currentState.peerId,
            candidate: event.candidate.candidate,
            sdpMLineIndex: event.candidate.sdpMLineIndex,
            sdpMid: event.candidate.sdpMid,
          });
        }
      };
      this.peerConnection.ontrack = (event) => {
        this.zone.run(() => {
          this.updateState({ remoteStream: event.streams[0] });
        });
      };
      this.peerConnection.onconnectionstatechange = () => {
        this.zone.run(() => {
          if (this.peerConnection?.connectionState === 'disconnected' || this.peerConnection?.connectionState === 'failed') {
            this.cleanup();
            this.updateState({ status: 'idle', direction: 'outgoing', peerId: 0, peerName: '', isVideo: false });
          }
        });
      };
      resolve();
    });
  }

  private cleanup(): void {
    if (this.localStream) {
      this.localStream.getTracks().forEach(t => t.stop());
      this.localStream = null;
    }
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }
  }

  private updateState(partial: Partial<CallState>): void {
    this._currentState = { ...this._currentState, ...partial };
    this.callState.next(this._currentState);
  }

  private getUserId(): number {
    const user = sessionStorage.getItem('currentUser');
    if (user) return JSON.parse(user).userId;
    return 0;
  }

  private getUserName(): string {
    const user = sessionStorage.getItem('currentUser');
    if (user) return JSON.parse(user).fullName;
    return '';
  }
}
