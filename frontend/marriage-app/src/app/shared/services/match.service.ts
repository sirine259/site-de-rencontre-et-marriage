import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Match, CompatibilityResult } from '../models/match.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class MatchService {
  private apiUrl = environment.apiUrl + '/matches';

  constructor(private http: HttpClient) {}

  swipe(toUserId: number, type: string): Observable<Match> {
    return this.http.post<Match>(`${this.apiUrl}/swipe`, { toUserId, type });
  }

  getMatches(): Observable<Match[]> {
    return this.http.get<Match[]>(`${this.apiUrl}`);
  }

  getRecommendations(page = 0, size = 20): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/recommendations`, {
      params: { page: page.toString(), size: size.toString() }
    });
  }

  respondToMatch(matchId: number, action: string): Observable<Match> {
    return this.http.post<Match>(`${this.apiUrl}/${matchId}/respond`, null, {
      params: { action }
    });
  }

  getCompatibility(userId: number): Observable<CompatibilityResult> {
    return this.http.get<CompatibilityResult>(`${this.apiUrl}/compatibility/${userId}`);
  }
}
