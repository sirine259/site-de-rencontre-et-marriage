import { Component, OnInit, OnDestroy } from '@angular/core';
import { CallService, CallState, CallStatus } from '../../../shared/services/call.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-call-modal',
  templateUrl: './call-modal.component.html',
  styles: [`:host { display: none; }`]
})
export class CallModalComponent implements OnInit, OnDestroy {
  state: CallState = { status: 'idle', direction: 'outgoing', peerId: 0, peerName: '', isVideo: false };
  private sub!: Subscription;
  private ringInterval: any = null;
  private ringOscillators: OscillatorNode[] = [];

  constructor(private callService: CallService) {}

  ngOnInit(): void {
    this.sub = this.callService.state$.subscribe(s => {
      this.state = s;
      if (s.status === 'ringing' && s.direction === 'incoming') {
        this.startRinging();
      } else {
        this.stopRinging();
      }
    });
  }

  ngOnDestroy(): void {
    if (this.sub) this.sub.unsubscribe();
    this.stopRinging();
  }

  get visible(): boolean {
    return this.state.status !== 'idle' && this.state.status !== 'ended';
  }

  get isVideoCall(): boolean {
    return this.state.isVideo;
  }

  get statusText(): string {
    switch (this.state.status) {
      case 'calling': return 'Appel en cours...';
      case 'ringing': return 'Appel entrant...';
      case 'connected': return 'En communication';
      case 'ended': return 'Appel terminé';
      case 'rejected': return 'Appel refuse';
      case 'busy': return 'Occupé(e)';
      default: return '';
    }
  }

  get localStream(): MediaStream | undefined {
    return this.state.localStream;
  }

  get remoteStream(): MediaStream | undefined {
    return this.state.remoteStream;
  }

  answer(isVideo: boolean): void {
    this.callService.answerCall(isVideo);
    this.stopRinging();
  }

  reject(): void {
    this.callService.rejectCall();
    this.stopRinging();
  }

  end(): void {
    this.callService.endCall();
    this.stopRinging();
  }

  toggleMic(): void {
    this.callService.toggleMic();
  }

  toggleCamera(): void {
    this.callService.toggleCamera();
  }

  get micEnabled(): boolean {
    return this.callService.micEnabled;
  }

  get cameraEnabled(): boolean {
    return this.callService.cameraEnabled;
  }

  private startRinging(): void {
    this.stopRinging();
    const playRing = () => {
      try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const freqs = [440, 480];
        const oscs: OscillatorNode[] = [];
        freqs.forEach(freq => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.value = freq;
          osc.type = 'sine';
          gain.gain.setValueAtTime(0.15, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.8);
          oscs.push(osc);
        });
        this.ringOscillators = oscs;
      } catch (e) {}
    };
    playRing();
    this.ringInterval = setInterval(playRing, 1500);
  }

  private stopRinging(): void {
    if (this.ringInterval) {
      clearInterval(this.ringInterval);
      this.ringInterval = null;
    }
    this.ringOscillators.forEach(o => {
      try { o.stop(); } catch {}
    });
    this.ringOscillators = [];
  }
}
