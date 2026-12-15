import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from './shared/services/auth.service';
import { StompService } from './shared/services/stomp.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit, OnDestroy {
  isLoggedIn = false;
  private authSub!: Subscription;

  constructor(
    private auth: AuthService,
    private stomp: StompService
  ) {}

  ngOnInit(): void {
    this.authSub = this.auth.currentUser$.subscribe(user => {
      this.isLoggedIn = !!user;
      if (user && user.token && !this.stomp.isConnected()) {
        this.stomp.connect(user.token, user.email).catch(err => {
          console.error('WebSocket connect failed', err);
        });
      }
    });
  }

  ngOnDestroy(): void {
    if (this.authSub) this.authSub.unsubscribe();
    this.stomp.disconnect();
  }
}
