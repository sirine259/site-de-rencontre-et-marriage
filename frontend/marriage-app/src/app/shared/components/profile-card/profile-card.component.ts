import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile-card',
  templateUrl: './profile-card.component.html',
  styleUrls: ['./profile-card.component.css']
})
export class ProfileCardComponent {
  @Input() profile: any;
  @Input() showActions = false;
  @Output() messageUser = new EventEmitter<any>();
  @Output() subscribeUser = new EventEmitter<any>();

  constructor(private router: Router) {}

  get age(): number {
    if (!this.profile?.dateOfBirth) return 0;
    const birth = new Date(this.profile.dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
  }

  formatStatus(status: string): string {
    if (!status) return '';
    return status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  viewProfile(): void {
    if (this.profile?.userId) {
      this.router.navigate(['/profile', this.profile.userId]);
    }
  }

  onMessage(event: Event): void {
    event.stopPropagation();
    this.messageUser.emit(this.profile);
  }

  onSubscribe(event: Event): void {
    event.stopPropagation();
    this.subscribeUser.emit(this.profile);
  }
}
