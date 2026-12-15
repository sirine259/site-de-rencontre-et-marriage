import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../models/user.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = environment.apiUrl + '/auth';
  private currentUserSubject = new BehaviorSubject<AuthResponse | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    const stored = sessionStorage.getItem('currentUser');
    if (stored) {
      try {
        const user = JSON.parse(stored);
        if (user && user.token) {
          const payload = JSON.parse(atob(user.token.split('.')[1]));
          if (payload.exp * 1000 > Date.now()) {
            this.currentUserSubject.next(user);
            this.validateSession(user.token);
          } else {
            sessionStorage.removeItem('currentUser');
          }
        } else {
          sessionStorage.removeItem('currentUser');
        }
      } catch {
        sessionStorage.removeItem('currentUser');
      }
    }
  }

  private validateSession(token: string): void {
    this.http.get<AuthResponse>(`${this.apiUrl}/me`, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      error: () => {
        sessionStorage.removeItem('currentUser');
        this.currentUserSubject.next(null);
      }
    });
  }

  get currentUser(): AuthResponse | null {
    return this.currentUserSubject.value;
  }

  get token(): string | null {
    return this.currentUser?.token || null;
  }

  get isLoggedIn(): boolean {
    return !!this.currentUser;
  }

  get isAdmin(): boolean {
    return this.currentUser?.role === 'ADMIN' || this.currentUser?.role === 'MODERATOR';
  }

  get hasAccess(): boolean {
    return this.currentUser?.hasAccess || false;
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
      tap(response => this.handleAuth(response))
    );
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, request).pipe(
      tap(response => this.handleAuth(response))
    );
  }

  refreshToken(): Observable<AuthResponse> {
    const refreshToken = this.currentUser?.refreshToken;
    return this.http.post<AuthResponse>(`${this.apiUrl}/refresh`, null, {
      headers: { Authorization: `Bearer ${refreshToken}` }
    }).pipe(tap(response => this.handleAuth(response)));
  }

  getUser(id: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/${id}`);
  }

  logout(): void {
    sessionStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  private handleAuth(response: AuthResponse): void {
    sessionStorage.setItem('currentUser', JSON.stringify(response));
    this.currentUserSubject.next(response);
  }

  setCurrentUser(response: AuthResponse): void {
    this.handleAuth(response);
  }
}
