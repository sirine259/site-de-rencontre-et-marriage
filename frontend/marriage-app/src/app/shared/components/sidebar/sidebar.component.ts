import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { StompService } from '../../services/stomp.service';
import { NotificationService } from '../../services/notification.service';
import { SubscriptionTier } from '../../models/user.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html'
})
export class SidebarComponent implements OnInit, OnDestroy {
  isLoggedIn = false;
  isAdmin = false;
  userName = '';
  subscriptionTier: SubscriptionTier = 'FREE';
  drawerOpen = false;
  unreadNotifications = 0;
  private authSub!: Subscription;
  private stompNotifSub!: Subscription;
  private notifSub!: Subscription;

  navItems = [
    { route: '/dashboard', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { route: '/search', label: 'Recherche', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
    { route: '/matches', label: 'Matchs', icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z' },
    { route: '/chat', label: 'Chat', icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' },
    { route: '/profile', label: 'Profil', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    { route: '/subscription', label: 'Abonnement', icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z' },
  ];

  constructor(
    private auth: AuthService,
    private router: Router,
    private stomp: StompService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.authSub = this.auth.currentUser$.subscribe(user => {
      this.isLoggedIn = !!user;
      this.isAdmin = user?.role === 'ADMIN' || user?.role === 'MODERATOR';
      this.userName = user?.fullName || '';
      this.subscriptionTier = (user?.subscriptionTier as SubscriptionTier) || 'FREE';
      if (user && user.hasAccess) {
        this.loadUnreadCount();
      }
    });
    this.stompNotifSub = this.stomp.onNotification.subscribe(() => {
      this.unreadNotifications++;
    });
  }

  ngOnDestroy(): void {
    if (this.authSub) this.authSub.unsubscribe();
    if (this.stompNotifSub) this.stompNotifSub.unsubscribe();
    if (this.notifSub) this.notifSub.unsubscribe();
  }

  private loadUnreadCount(): void {
    this.notifSub = this.notificationService.getUnreadCount().subscribe({
      next: (res) => { this.unreadNotifications = res.count; },
      error: () => {}
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  closeDrawer(): void {
    this.drawerOpen = false;
  }

  get tierBadge(): string {
    const map: Record<string, string> = {
      'FREE': 'badge-error',
      'BASIC': 'badge-info',
      'PREMIUM': 'badge-warning',
      'VIP': 'badge-secondary'
    };
    return map[this.subscriptionTier] || 'badge-error';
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
}
