import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { StompService } from '../../services/stomp.service';
import { NotificationService } from '../../services/notification.service';
import { SubscriptionTier } from '../../models/user.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html'
})
export class NavbarComponent implements OnInit, OnDestroy {
  isLoggedIn = false;
  isAdmin = false;
  userName = '';
  subscriptionTier: SubscriptionTier = 'FREE';
  drawerOpen = false;
  unreadNotifications = 0;
  private authSub!: Subscription;
  private notifSub!: Subscription;
  private stompNotifSub!: Subscription;

  navItems = [
    { route: '/dashboard', label: 'Dashboard' },
    { route: '/search', label: 'Recherche' },
    { route: '/matches', label: 'Matchs' },
    { route: '/chat', label: 'Chat' },
    { route: '/profile', label: 'Profil' },
    { route: '/subscription', label: 'Abonnement' },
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

  onChatClick(): void {
    if (this.unreadNotifications > 0) {
      this.notificationService.markAllAsRead().subscribe({
        next: () => { this.unreadNotifications = 0; },
        error: () => {}
      });
    }
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  toggleDrawer(event: any): void {
    this.drawerOpen = event.target.checked;
  }

  closeDrawer(): void {
    this.drawerOpen = false;
    const cb = document.getElementById('mobile-drawer') as HTMLInputElement;
    if (cb) cb.checked = false;
  }
}
