import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User, Role, SubscriptionTier } from '../models/user.model';
import { environment } from '../../../environments/environment';

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  premiumUsers: number;
  newUsersToday: number;
  newUsersThisWeek: number;
  totalMatches: number;
  totalPayments: number;
  totalRevenue: number;
  usersByMaritalStatus: { [key: string]: number };
  usersBySubscriptionTier: { [key: string]: number };
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private apiUrl = environment.apiUrl + '/admin';

  constructor(private http: HttpClient) {}

  getStats(): Observable<AdminStats> {
    return this.http.get<AdminStats>(`${this.apiUrl}/stats`);
  }

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`);
  }

  getUsersByTier(tier: SubscriptionTier): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users/tier/${tier}`);
  }

  updateUserRole(userId: number, role: Role): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/users/${userId}/role`, null, {
      params: { role }
    });
  }

  toggleUserLock(userId: number): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/users/${userId}/toggle-lock`, {});
  }
}
