import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ChatMessage, Conversation } from '../models/message.model';
import { environment } from '../../../environments/environment';

export interface UserSearchResult {
  id: number;
  fullName: string;
  email: string;
}

@Injectable({ providedIn: 'root' })
export class ChatService {
  private apiUrl = environment.apiUrl + '/chat';
  private userApiUrl = environment.apiUrl + '/users';

  constructor(private http: HttpClient) {}

  searchUsers(query: string): Observable<UserSearchResult[]> {
    const params = new HttpParams().set('q', query);
    return this.http.get<UserSearchResult[]>(`${this.userApiUrl}/search-users`, { params });
  }

  createConversation(participantIds: number[]): Observable<Conversation> {
    return this.http.post<Conversation>(`${this.apiUrl}/conversations`, participantIds);
  }

  getConversations(): Observable<Conversation[]> {
    return this.http.get<Conversation[]>(`${this.apiUrl}/conversations`);
  }

  getConversationMessages(conversationId: string): Observable<ChatMessage[]> {
    return this.http.get<ChatMessage[]>(`${this.apiUrl}/conversations/${conversationId}/messages`);
  }

  sendMessage(conversationId: string, content: string): Observable<ChatMessage> {
    return this.http.post<ChatMessage>(`${this.apiUrl}/conversations/${conversationId}/messages`, { content });
  }

  sendImage(conversationId: string, file: File): Observable<ChatMessage> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('conversationId', conversationId);
    return this.http.post<ChatMessage>(`${this.apiUrl}/conversations/${conversationId}/images`, formData);
  }

  sendAudio(conversationId: string, file: File): Observable<ChatMessage> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('conversationId', conversationId);
    return this.http.post<ChatMessage>(`${this.apiUrl}/conversations/${conversationId}/audio`, formData);
  }

  uploadFile(file: File): Observable<{ url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ url: string }>(`${this.apiUrl}/upload`, formData);
  }

  markAsRead(conversationId: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/conversations/${conversationId}/read`, {});
  }
}
