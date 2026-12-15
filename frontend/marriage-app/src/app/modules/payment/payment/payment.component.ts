import { Component, OnInit } from '@angular/core';
import { PaymentService } from '../../../shared/services/payment.service';
import { AuthService } from '../../../shared/services/auth.service';

@Component({
  selector: 'app-payment',
  templateUrl: './payment.component.html'
})
export class PaymentComponent implements OnInit {
  loading = false;
  message = '';
  isError = false;
  tier = '';

  constructor(
    private payment: PaymentService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    this.auth.currentUser$.subscribe(u => {
      this.tier = u?.subscriptionTier || 'FREE';
    });
  }

  checkout(plan: string): void {
    this.loading = true;
    this.message = '';
    this.isError = false;
    this.payment.createCheckoutSession({ tier: plan }).subscribe({
      next: (res) => { window.location.href = res.sessionUrl; },
      error: (err) => {
        this.message = err.error?.message || 'Erreur de paiement';
        this.isError = true;
        this.loading = false;
      }
    });
  }

  get tierLabel(): string {
    const labels: Record<string, string> = { 'FREE': 'Gratuit', 'BASIC': 'Basic', 'PREMIUM': 'Premium', 'VIP': 'VIP' };
    return labels[this.tier] || this.tier;
  }
}
