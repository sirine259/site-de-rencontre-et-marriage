import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ChatService, UserSearchResult } from '../../../shared/services/chat.service';
import { AuthService } from '../../../shared/services/auth.service';
import { StompService } from '../../../shared/services/stomp.service';
import { CallService } from '../../../shared/services/call.service';
import { ChatMessage, Conversation } from '../../../shared/models/message.model';
import { Subscription, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html'
})
export class ChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messagesEnd') messagesEnd!: ElementRef;
  @ViewChild('fileInput') fileInput!: ElementRef;

  conversations: Conversation[] = [];
  selectedConversation: Conversation | null = null;
  messages: ChatMessage[] = [];
  newMessage = '';
  loading = true;
  hasAccess = false;
  userId: number = 0;
  userName: string = '';
  searchTerm: string = '';
  selectedImage: File | null = null;
  imagePreview: string | null = null;
  uploadingImage = false;
  previewImageUrl: string | null = null;
  showUserSearch = false;
  showEmojiPicker = false;
  userSearchQuery = '';
  userSearchResults: UserSearchResult[] = [];
  searchingUsers = false;
  unreadCounts: { [conversationId: string]: number } = {};
  errorMessage: string = '';
  private userSearchSubject = new Subject<string>();
  private authSub!: Subscription;
  private searchSub!: Subscription;
  private stompMessageSub!: Subscription;
  private stompNotifSub!: Subscription;
  private pendingConversationId: string | null = null;

  isRecording = false;
  recordingTime = 0;
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private recordingInterval: any = null;
  playingAudioId: string | null = null;

  private likedMessages: Set<string> = new Set();
  private waveformCache: { [msgId: string]: number[] } = {};

  constructor(
    private chatService: ChatService,
    private auth: AuthService,
    private stomp: StompService,
    private callService: CallService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['conversationId']) {
        this.pendingConversationId = params['conversationId'];
      }
    });

    this.authSub = this.auth.currentUser$.subscribe(u => {
      if (u) {
        this.userId = u.userId;
        this.userName = u.fullName;
        this.hasAccess = u.hasAccess;
        if (this.hasAccess && u.token) {
          if (this.stomp.isConnected()) {
            this.subscribeToRealTimeMessages();
            this.loadConversations();
          } else {
            this.stomp.connect(u.token, u.email).then(() => {
              this.subscribeToRealTimeMessages();
              this.loadConversations();
            }).catch(() => {
              this.loadConversations();
            });
          }
        } else {
          this.loading = false;
        }
      }
    });
    this.searchSub = this.userSearchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(query => {
        if (!query.trim()) {
          this.userSearchResults = [];
          this.searchingUsers = false;
          return [];
        }
        this.searchingUsers = true;
        return this.chatService.searchUsers(query);
      })
    ).subscribe({
      next: (results: any) => {
        this.userSearchResults = results as UserSearchResult[];
        this.searchingUsers = false;
      },
      error: () => {
        this.searchingUsers = false;
      }
    });
  }

  private subscribeToRealTimeMessages(): void {
    this.stompMessageSub = this.stomp.onMessage.subscribe(msg => {
      if (this.selectedConversation && msg.conversationId === this.selectedConversation.id) {
        const exists = this.messages.some(m => m.id === msg.id);
        if (!exists) {
          this.messages.push(msg);
          if (msg.messageType === 'AUDIO' && msg.senderId !== this.userId) {
            setTimeout(() => this.autoPlayAudio(msg), 300);
          }
        }
      } else if (msg.conversationId) {
        this.unreadCounts[msg.conversationId] = (this.unreadCounts[msg.conversationId] || 0) + 1;
      }
      const conv = this.conversations.find(c => c.id === msg.conversationId);
      if (conv) {
        if (msg.messageType === 'AUDIO') {
          conv.lastMessage = '🎤 Message vocal';
        } else if (msg.messageType === 'IMAGE') {
          conv.lastMessage = '[Photo]';
        } else {
          conv.lastMessage = msg.content || '';
        }
        conv.lastMessageTime = msg.timestamp || msg.createdAt;
        const idx = this.conversations.indexOf(conv);
        if (idx > 0) {
          this.conversations.splice(idx, 1);
          this.conversations.unshift(conv);
        }
      } else if (msg.conversationId) {
        this.loadConversations();
      }
    });

    this.stompNotifSub = this.stomp.onNotification.subscribe(notif => {
      if (notif.type === 'NEW_CONVERSATION' && notif.conversationId) {
        this.loadConversations();
      }
    });
  }

  ngOnDestroy(): void {
    if (this.authSub) this.authSub.unsubscribe();
    if (this.searchSub) this.searchSub.unsubscribe();
    if (this.stompMessageSub) this.stompMessageSub.unsubscribe();
    if (this.stompNotifSub) this.stompNotifSub.unsubscribe();
    this.stopRecording();
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  get filteredConversations(): Conversation[] {
    if (!this.searchTerm.trim()) return this.conversations;
    const term = this.searchTerm.toLowerCase();
    return this.conversations.filter(c => c.partnerName?.toLowerCase().includes(term));
  }

  private loadConversations(): void {
    this.chatService.getConversations().subscribe({
      next: (data) => {
        const previousCounts = { ...this.unreadCounts };
        this.conversations = data;
        this.conversations.forEach(c => {
          const backendCount = c.unreadCount || 0;
          const realtimeCount = previousCounts[c.id] || 0;
          this.unreadCounts[c.id] = Math.max(backendCount, realtimeCount);
        });
        if (this.pendingConversationId) {
          const conv = this.conversations.find(c => c.id === this.pendingConversationId);
          if (conv) {
            this.selectConversation(conv);
          }
          this.pendingConversationId = null;
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  selectConversation(conv: Conversation): void {
    this.selectedConversation = conv;
    this.unreadCounts[conv.id] = 0;
    this.chatService.markAsRead(conv.id).subscribe({ error: () => {} });
    this.chatService.getConversationMessages(conv.id).subscribe({
      next: (data) => {
        this.messages = data;
        this.messages.forEach(m => {
          if (this.likedMessages.has(m.id)) {
            m.liked = true;
          }
        });
      }
    });
  }

  sendMessage(): void {
    if (!this.newMessage.trim() || !this.selectedConversation) return;
    const content = this.newMessage.trim();
    this.newMessage = '';
    this.errorMessage = '';
    this.showEmojiPicker = false;
    this.chatService.sendMessage(this.selectedConversation.id, content).subscribe({
      next: (msg) => {
        const exists = this.messages.some(m => m.id === msg.id);
        if (!exists) this.messages.push(msg);
      },
      error: (err) => {
        console.error('Failed to send message', err);
        const errorMsg = err.error?.error || err.message || 'Erreur inconnue';
        this.errorMessage = 'Erreur: ' + errorMsg;
        this.newMessage = content;
        setTimeout(() => this.errorMessage = '', 5000);
      }
    });
  }

  triggerFileInput(): void {
    this.fileInput?.nativeElement?.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedImage = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreview = e.target?.result as string;
      };
      reader.readAsDataURL(this.selectedImage);
    }
  }

  cancelImage(): void {
    this.selectedImage = null;
    this.imagePreview = null;
  }

  sendImage(): void {
    if (!this.selectedImage || !this.selectedConversation) return;
    this.uploadingImage = true;
    this.chatService.sendImage(this.selectedConversation.id, this.selectedImage).subscribe({
      next: (msg) => {
        this.messages.push(msg);
        this.uploadingImage = false;
        this.cancelImage();
      },
      error: () => {
        this.uploadingImage = false;
      }
    });
  }

  startVideoCall(): void {
    const partnerId = this.selectedConversation?.participantIds?.find(id => id !== this.userId);
    const partnerName = this.selectedConversation?.partnerName || 'contact';
    if (partnerId) this.callService.startCall(partnerId, partnerName, true);
  }

  startAudioCall(): void {
    const partnerId = this.selectedConversation?.participantIds?.find(id => id !== this.userId);
    const partnerName = this.selectedConversation?.partnerName || 'contact';
    if (partnerId) this.callService.startCall(partnerId, partnerName, false);
  }

  openImagePreview(url: string): void {
    this.previewImageUrl = url;
  }

  closeImagePreview(): void {
    this.previewImageUrl = null;
  }

  isOwnMessage(msg: ChatMessage): boolean {
    return msg.senderId === this.userId;
  }

  isImageMessage(msg: ChatMessage): boolean {
    return msg.messageType === 'IMAGE' && !!msg.mediaUrl;
  }

  isAudioMessage(msg: ChatMessage): boolean {
    return msg.messageType === 'AUDIO' && !!msg.mediaUrl;
  }

  getWaveformBars(msgId: string): number[] {
    if (!this.waveformCache[msgId]) {
      const bars: number[] = [];
      for (let i = 0; i < 8; i++) {
        bars.push(Math.random() * 12 + 4);
      }
      this.waveformCache[msgId] = bars;
    }
    return this.waveformCache[msgId];
  }

  toggleLike(msg: ChatMessage): void {
    if (msg.liked) {
      msg.liked = false;
      this.likedMessages.delete(msg.id);
    } else {
      msg.liked = true;
      msg.likeAnimating = true;
      this.likedMessages.add(msg.id);
      setTimeout(() => msg.likeAnimating = false, 600);
    }
  }

  async startRecording(): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.audioChunks = [];
      this.mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) this.audioChunks.push(event.data);
      };

      this.mediaRecorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        if (this.audioChunks.length > 0 && this.selectedConversation) {
          const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
          this.sendAudioMessage(audioBlob);
        }
        this.audioChunks = [];
      };

      this.mediaRecorder.start();
      this.isRecording = true;
      this.recordingTime = 0;
      this.recordingInterval = setInterval(() => this.recordingTime++, 1000);
    } catch (err) {
      console.error('Microphone access denied', err);
      this.errorMessage = 'Accès au microphone refusé';
      setTimeout(() => this.errorMessage = '', 3000);
    }
  }

  stopRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
    this.isRecording = false;
    if (this.recordingInterval) {
      clearInterval(this.recordingInterval);
      this.recordingInterval = null;
    }
  }

  cancelRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.ondataavailable = null;
      this.mediaRecorder.onstop = null;
      this.mediaRecorder.stop();
    }
    this.audioChunks = [];
    this.isRecording = false;
    if (this.recordingInterval) {
      clearInterval(this.recordingInterval);
      this.recordingInterval = null;
    }
  }

  private sendAudioMessage(blob: Blob): void {
    if (!this.selectedConversation) return;
    const file = new File([blob], 'audio.webm', { type: 'audio/webm' });
    this.chatService.sendAudio(this.selectedConversation.id, file).subscribe({
      next: (msg) => {
        const exists = this.messages.some(m => m.id === msg.id);
        if (!exists) this.messages.push(msg);
      },
      error: () => {
        this.errorMessage = "Erreur lors de l'envoi de l'audio";
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  toggleAudioPlay(msg: ChatMessage): void {
    const audio = document.getElementById('audio-' + msg.id) as HTMLAudioElement;
    if (!audio) return;

    if (this.playingAudioId === msg.id) {
      audio.pause();
      audio.currentTime = 0;
      this.playingAudioId = null;
    } else {
      const currentAudio = document.getElementById('audio-' + this.playingAudioId) as HTMLAudioElement;
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }
      audio.play();
      this.playingAudioId = msg.id;
      audio.onended = () => {
        this.playingAudioId = null;
      };
    }
  }

  private autoPlayAudio(msg: ChatMessage): void {
    setTimeout(() => {
      const audio = document.getElementById('audio-' + msg.id) as HTMLAudioElement;
      if (audio) {
        audio.play().catch(() => {});
        this.playingAudioId = msg.id;
        audio.onended = () => {
          this.playingAudioId = null;
        };
      }
    }, 500);
  }

  formatRecordingTime(): string {
    const m = Math.floor(this.recordingTime / 60);
    const s = this.recordingTime % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  private scrollToBottom(): void {
    try {
      this.messagesEnd?.nativeElement.scrollIntoView({ behavior: 'smooth' });
    } catch {}
  }

  formatTime(date: Date | string | undefined): string {
    if (!date) return '';
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return '';
    const d = new Date(date);
    const today = new Date();
    if (d.toDateString() === today.toDateString()) return this.formatTime(date);
    return d.toLocaleDateString([], { day: 'numeric', month: 'short' });
  }

  getInitials(name: string | undefined): string {
    return (name || '?').charAt(0).toUpperCase();
  }

  goToSubscription(): void {
    this.router.navigate(['/subscription']);
  }

  getUnreadCount(convId: string): number {
    return this.unreadCounts[convId] || 0;
  }

  openNewConversation(): void {
    this.showUserSearch = !this.showUserSearch;
    this.showEmojiPicker = false;
    if (this.showUserSearch) {
      this.userSearchQuery = '';
      this.userSearchResults = [];
    }
  }

  toggleEmojiPicker(): void {
    this.showEmojiPicker = !this.showEmojiPicker;
  }

  onEmojiSelected(emoji: string): void {
    this.newMessage += emoji;
  }

  onUserSearchInput(query: string): void {
    this.userSearchSubject.next(query);
  }

  startConversation(user: UserSearchResult): void {
    const participantIds = [this.userId, user.id];
    this.errorMessage = '';
    this.chatService.createConversation(participantIds).subscribe({
      next: (conv) => {
        this.conversations.unshift(conv);
        this.showUserSearch = false;
        this.userSearchQuery = '';
        this.userSearchResults = [];
        this.selectConversation(conv);
      },
      error: (err) => {
        console.error('Failed to create conversation', err);
        const errorMsg = err.error?.error || err.message || 'Erreur inconnue';
        this.errorMessage = 'Erreur: ' + errorMsg;
        setTimeout(() => this.errorMessage = '', 5000);
      }
    });
  }
}
