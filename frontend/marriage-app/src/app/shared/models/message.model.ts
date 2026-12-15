export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: number;
  senderName: string;
  content: string;
  timestamp: Date;
  createdAt?: Date;
  messageType: string;
  mediaUrl: string;
  read: boolean;
  liked?: boolean;
  likeAnimating?: boolean;
}

export interface Conversation {
  id: string;
  participantIds: number[];
  lastMessage: string;
  lastMessageTime: Date;
  lastMessageAt?: Date;
  createdAt: Date;
  active: boolean;
  partnerName?: string;
  partnerAvatar?: string;
  unreadCount?: number;
}
