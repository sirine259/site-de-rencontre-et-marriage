import { Injectable, NgZone } from '@angular/core';
import { Client, IMessage } from '@stomp/stompjs';
import { Observable, Subject } from 'rxjs';
import { ChatMessage } from '../models/message.model';
import { environment } from '../../../environments/environment';

export interface SignalingMessage {
  type: 'offer' | 'answer' | 'accepted' | 'ice-candidate' | 'end' | 'reject' | 'busy';
  fromUserId: number;
  fromUserName: string;
  targetUserId: number;
  isVideo?: boolean;
  sdp?: string;
  candidate?: string;
  sdpMLineIndex?: number;
  sdpMid?: string;
  message?: string;
}

export interface StompNotification {
  type: string;
  title: string;
  message: string;
  conversationId?: string;
}

function buildWsUrl(): string {
  if (environment.wsUrl.startsWith('ws') || environment.wsUrl.startsWith('wss')) {
    return environment.wsUrl;
  }
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  return `${proto}://${location.host}${environment.wsUrl}`;
}

@Injectable({ providedIn: 'root' })
export class StompService {
  private client!: Client;
  private callSubject = new Subject<SignalingMessage>();
  private messageSubject = new Subject<ChatMessage>();
  private notificationSubject = new Subject<StompNotification>();
  private username: string = '';

  constructor(private zone: NgZone) {}

  connect(token: string, username: string): Promise<void> {
    if (this.client?.active) {
      this.client.deactivate();
    }
    this.username = username;
    return new Promise((resolve, reject) => {
      this.client = new Client({
        brokerURL: buildWsUrl(),
        connectHeaders: { Authorization: `Bearer ${token}` },
        reconnectDelay: 5000,
        heartbeatIncoming: 10000,
        heartbeatOutgoing: 10000,
      });

      this.client.onConnect = () => {
        this.subscribeToQueues();
        resolve();
      };

      this.client.onStompError = (frame) => {
        console.error('STOMP error:', frame.headers['message']);
        reject(new Error(frame.headers['message']));
      };

      this.client.onWebSocketClose = (evt) => {
        console.warn('WebSocket closed:', evt.code, evt.reason);
      };

      this.client.onWebSocketError = (evt) => {
        console.error('WebSocket error:', evt);
      };

      this.client.activate();
    });
  }

  private subscribeToQueues(): void {
    this.client.subscribe(`/user/${this.username}/queue/call`, (msg: IMessage) => {
      this.zone.run(() => {
        try {
          const data = JSON.parse(msg.body) as SignalingMessage;
          this.callSubject.next(data);
        } catch (e) {
          console.error('STOMP call parse error', e);
        }
      });
    });
    this.client.subscribe(`/user/${this.username}/queue/messages`, (msg: IMessage) => {
      this.zone.run(() => {
        try {
          const data = JSON.parse(msg.body) as ChatMessage;
          this.messageSubject.next(data);
          this.playNotificationSound();
        } catch (e) {
          console.error('STOMP message parse error', e);
        }
      });
    });
    this.client.subscribe(`/user/${this.username}/queue/notifications`, (msg: IMessage) => {
      this.zone.run(() => {
        try {
          const data = JSON.parse(msg.body) as StompNotification;
          this.notificationSubject.next(data);
        } catch (e) {
          console.error('STOMP notification parse error', e);
        }
      });
    });
  }

  disconnect(): void {
    if (this.client?.active) {
      this.client.deactivate();
    }
  }

  private playNotificationSound(): void {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        osc.type = 'sine';
        const startTime = ctx.currentTime + i * 0.12;
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.25, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.3);
        osc.start(startTime);
        osc.stop(startTime + 0.3);
      });
    } catch (e) {
      // Audio not supported
    }
  }

  get onCallSignal(): Observable<SignalingMessage> {
    return this.callSubject.asObservable();
  }

  get onMessage(): Observable<ChatMessage> {
    return this.messageSubject.asObservable();
  }

  get onNotification(): Observable<StompNotification> {
    return this.notificationSubject.asObservable();
  }

  send(destination: string, body: any): void {
    if (this.client?.active) {
      this.client.publish({ destination, body: JSON.stringify(body) });
    }
  }

  isConnected(): boolean {
    return this.client?.active ?? false;
  }
}
