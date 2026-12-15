import { Component, OnInit } from '@angular/core';

interface PlanConfig {
  key: string;
  name: string;
  price: number;
  features: string[];
  maxLikes: string;
  color: string;
  popular: boolean;
}

@Component({
  selector: 'app-admin-subscriptions',
  templateUrl: './admin-subscriptions.component.html'
})
export class AdminSubscriptionsComponent implements OnInit {
  plans: PlanConfig[] = [];
  editingPlan: PlanConfig | null = null;
  saveMessage = '';

  ngOnInit(): void {
    this.loadPlans();
  }

  loadPlans(): void {
    const stored = localStorage.getItem('admin_plans');
    if (stored) {
      this.plans = JSON.parse(stored);
    } else {
      this.plans = [
        { key: 'BASIC', name: 'Basic', price: 9.99, maxLikes: '20 likes/jour', color: 'blue', popular: false,
          features: ['20 likes/jour', 'Messagerie illimitée', 'Recherche standard', 'Photos illimitées', 'Voir qui vous aime'] },
        { key: 'PREMIUM', name: 'Premium', price: 19.99, maxLikes: 'Likes illimités', color: 'amber', popular: true,
          features: ['Likes illimités', 'Messagerie illimitée', 'Recherche avancée', 'Photos illimitées', 'Voir qui vous aime', '3 Super Likes/mois'] },
        { key: 'VIP', name: 'VIP', price: 89.99, maxLikes: 'Tout illimité', color: 'purple', popular: false,
          features: ['Tout illimité', 'Super Likes illimités', 'Match prioritaire', 'Support dédié 24/7', 'Badge VIP exclusif', 'Accès événements VIP', 'Consultant personnel'] }
      ];
    }
  }

  editPlan(plan: PlanConfig): void {
    this.editingPlan = { ...plan, features: [...plan.features] };
  }

  savePlan(): void {
    if (!this.editingPlan) return;
    const idx = this.plans.findIndex(p => p.key === this.editingPlan!.key);
    if (idx >= 0) this.plans[idx] = { ...this.editingPlan };
    localStorage.setItem('admin_plans', JSON.stringify(this.plans));
    this.editingPlan = null;
    this.saveMessage = 'Plan sauvegardé avec succès !';
    setTimeout(() => this.saveMessage = '', 3000);
  }

  cancelEdit(): void {
    this.editingPlan = null;
  }

  addFeature(): void {
    if (this.editingPlan) this.editingPlan.features.push('');
  }

  removeFeature(index: number): void {
    if (this.editingPlan) this.editingPlan.features.splice(index, 1);
  }

  togglePopular(plan: PlanConfig): void {
    plan.popular = !plan.popular;
    localStorage.setItem('admin_plans', JSON.stringify(this.plans));
  }
}
