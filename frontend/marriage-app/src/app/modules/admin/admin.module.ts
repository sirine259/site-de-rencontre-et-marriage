import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { AdminGuard } from '../../shared/guards/admin.guard';

import { AdminLayoutComponent } from './admin-layout/admin-layout.component';
import { AdminSidebarComponent } from './admin-sidebar/admin-sidebar.component';
import { AdminOverviewComponent } from './admin-overview/admin-overview.component';
import { AdminUsersComponent } from './admin-users/admin-users.component';
import { AdminSubscriptionsComponent } from './admin-subscriptions/admin-subscriptions.component';
import { AdminSettingsComponent } from './admin-settings/admin-settings.component';
import { AdminReportsComponent } from './admin-reports/admin-reports.component';
import { AdminRevenueComponent } from './admin-revenue/admin-revenue.component';
import { AdminLoginComponent } from './admin-login/admin-login.component';

const routes: Routes = [
  { path: 'login', component: AdminLoginComponent },
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [AdminGuard],
    children: [
      { path: '', component: AdminOverviewComponent },
      { path: 'users', component: AdminUsersComponent },
      { path: 'subscriptions', component: AdminSubscriptionsComponent },
      { path: 'settings', component: AdminSettingsComponent },
      { path: 'reports', component: AdminReportsComponent },
      { path: 'revenue', component: AdminRevenueComponent },
    ]
  }
];

@NgModule({
  declarations: [
    AdminLayoutComponent,
    AdminSidebarComponent,
    AdminOverviewComponent,
    AdminUsersComponent,
    AdminSubscriptionsComponent,
    AdminSettingsComponent,
    AdminReportsComponent,
    AdminRevenueComponent,
    AdminLoginComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes)
  ]
})
export class AdminModule { }
