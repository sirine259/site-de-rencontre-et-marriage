import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../shared/services/auth.service';
import { PaymentService } from '../../../shared/services/payment.service';
import { SubscriptionTier } from '../../../shared/models/user.model';

interface Plan {
  key: SubscriptionTier;
  name: string;
  price: string;
  priceNum: number;
  color: string;
  borderColor: string;
  featured: boolean;
  popular: boolean;
  features: string[];
  disabled: boolean;
}

@Component({
  selector: 'app-subscription',
  templateUrl: './subscription.component.html'
})
export class SubscriptionComponent implements OnInit {
  currentTier: SubscriptionTier = 'FREE';
  userId = 0;
  loading = false;

  plans: Plan[] = [
    { key: 'BASIC', name: 'Basic', price: '9,99 €', priceNum: 9.99, color: 'bg-amber-100 text-amber-800', borderColor: 'border-amber-500', featured: false, popular: false, disabled: false, features: ['20 likes/jour', 'Messagerie illimitée', 'Recherche standard', 'Photos illimitées', 'Voir qui vous aime'] },
    { key: 'PREMIUM', name: 'Premium', price: '19,99 €', priceNum: 19.99, color: 'bg-gray-200 text-gray-700', borderColor: 'border-gray-400', featured: true, popular: true, disabled: false, features: ['Likes illimités', 'Messagerie illimitée', 'Recherche avancée', 'Photos illimitées', 'Voir qui vous aime', '3 Super Likes/mois'] },
    { key: 'VIP', name: 'VIP', price: '89,99 €', priceNum: 89.99, color: 'bg-purple-100 text-purple-800', borderColor: 'border-purple-500', featured: false, popular: false, disabled: false, features: ['Tout illimité', 'Super Likes illimités', 'Match prioritaire', 'Support dédié 24/7', 'Badge VIP exclusif', 'Accès événements VIP', 'Consultant personnel'] }
  ];

  constructor(
    private auth: AuthService,
    private payment: PaymentService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.auth.currentUser$.subscribe(u => {
      this.currentTier = (u?.subscriptionTier as SubscriptionTier) || 'FREE';
      this.userId = u?.userId || 0;
    });
  }

  selectPlan(plan: Plan): void {
    if (plan.key === this.currentTier) return;
    this.loading = true;
    this.payment.createCheckoutSession({ tier: plan.key }).subscribe({
      next: (res) => {
        if (res.sessionUrl && res.sessionUrl.includes('dashboard')) {
          this.auth.refreshToken().subscribe({
            next: () => this.router.navigate(['/dashboard']),
            error: () => this.router.navigate(['/dashboard'])
          });
        } else {
          window.location.href = res.sessionUrl;
        }
      },
      error: () => this.loading = false
    });
  }

  isCurrent(plan: Plan): boolean {
    return plan.key === this.currentTier;
  }

  isUpgrade(plan: Plan): boolean {
    const order: SubscriptionTier[] = ['BASIC', 'PREMIUM', 'VIP'];
    return order.indexOf(plan.key) > order.indexOf(this.currentTier);
  }
}
