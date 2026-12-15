import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../shared/services/auth.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

interface DashboardStats {
  totalMatches: number;
  unreadNotifications: number;
  totalConversations: number;
  likesReceived: number;
  profileViews: number;
  subscriptionTier: string;
  recentActivity: { type: string; text: string; time: string; color: string }[];
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  userName = '';
  subscriptionTier = 'FREE';
  loading = true;

  totalMatches = 0;
  unreadMessages = 0;
  totalConversations = 0;
  likesReceived = 0;
  recentActivity: { type: string; text: string; time: string; color: string; icon: string }[] = [];

  quickActions = [
    { label: 'Rechercher des profils', route: '/search', desc: 'Trouvez des personnes qui vous correspondent', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
    { label: 'Voir mes matchs', route: '/matches', desc: 'Consultez vos matchs et demandes en attente', icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z' },
    { label: 'Messagerie', route: '/chat', desc: 'Discutez avec vos matchs en temps réel', icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' },
    { label: 'Mon profil', route: '/profile', desc: 'Modifiez vos informations personnelles', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
  ];

  private activityIcons: Record<string, string> = {
    'MATCH': 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
    'MESSAGE': 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z',
    'LIKE': 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
    'PROFILE_VIEW': 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z',
  };

  constructor(
    private auth: AuthService,
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.auth.currentUser$.subscribe(user => {
      this.userName = user?.fullName || '';
      this.subscriptionTier = (user?.subscriptionTier as string) || 'FREE';
      if (user?.hasAccess) {
        this.loadStats();
      } else {
        this.loading = false;
      }
    });
  }

  loadStats(): void {
    this.http.get<DashboardStats>(`${environment.apiUrl}/dashboard/stats`).subscribe({
      next: (data) => {
        this.totalMatches = data.totalMatches;
        this.unreadMessages = data.unreadNotifications;
        this.totalConversations = data.totalConversations;
        this.likesReceived = data.likesReceived;
        this.recentActivity = (data.recentActivity || []).map(a => ({
          ...a,
          icon: this.activityIcons[a.type] || this.activityIcons['LIKE']
        }));
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  get tierLabel(): string {
    const map: Record<string, string> = {
      'FREE': 'Non abonné',
      'BASIC': 'Basic',
      'PREMIUM': 'Premium',
      'VIP': 'VIP'
    };
    return map[this.subscriptionTier] || 'Non abonné';
  }

  get tierColor(): string {
    const map: Record<string, string> = {
      'FREE': 'text-red-500 bg-red-50',
      'BASIC': 'text-blue-500 bg-blue-50',
      'PREMIUM': 'text-amber-500 bg-amber-50',
      'VIP': 'text-purple-500 bg-purple-50'
    };
    return map[this.subscriptionTier] || 'text-gray-500 bg-gray-50';
  }
}
