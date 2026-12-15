import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../shared/services/auth.service';
import { MatchService } from '../../../shared/services/match.service';
import { Match } from '../../../shared/models/match.model';

@Component({
  selector: 'app-matches',
  templateUrl: './matches.component.html',
  styleUrls: ['./matches.component.css']
})
export class MatchesComponent implements OnInit {
  acceptedMatches: Match[] = [];
  pendingMatches: Match[] = [];
  userId: number | null = null;
  loading = true;

  constructor(
    private auth: AuthService,
    private matchService: MatchService
  ) {}

  ngOnInit(): void {
    this.auth.currentUser$.subscribe(user => {
      if (user) {
        this.userId = user.userId;
        this.loadMatches();
      }
    });
  }

  private loadMatches(): void {
    this.matchService.getMatches().subscribe({
      next: (matches) => {
        this.acceptedMatches = matches.filter(m => m.status === 'accepted');
        this.pendingMatches = matches.filter(m => m.status === 'pending');
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  acceptMatch(matchId: number): void {
    this.matchService.respondToMatch(matchId, 'accepted').subscribe({
      next: () => this.loadMatches()
    });
  }

  rejectMatch(matchId: number): void {
    this.matchService.respondToMatch(matchId, 'rejected').subscribe({
      next: () => this.loadMatches()
    });
  }

  getMatchPartner(match: Match): string {
    return match.matchedUserId != null ? String(match.matchedUserId) : '?';
  }
}
