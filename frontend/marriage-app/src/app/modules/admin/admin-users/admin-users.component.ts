import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../../shared/services/admin.service';
import { User } from '../../../shared/models/user.model';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.component.html'
})
export class AdminUsersComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  loading = true;
  searchTerm = '';
  filterTier = 'ALL';
  filterRole = 'ALL';
  selectedUser: User | null = null;

  constructor(private admin: AdminService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.admin.getAllUsers().subscribe({
      next: (data) => { this.users = data; this.filteredUsers = data; this.loading = false; },
      error: () => this.loading = false
    });
  }

  applyFilters(): void {
    this.filteredUsers = this.users.filter(u => {
      const matchSearch = !this.searchTerm ||
        u.fullName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchTier = this.filterTier === 'ALL' || u.subscriptionTier === this.filterTier;
      const matchRole = this.filterRole === 'ALL' || u.role === this.filterRole;
      return matchSearch && matchTier && matchRole;
    });
  }

  toggleUserStatus(userId: number): void {
    this.admin.toggleUserLock(userId).subscribe({ next: () => this.loadUsers() });
  }

  changeRole(userId: number, role: string): void {
    this.admin.updateUserRole(userId, role as any).subscribe({ next: () => this.loadUsers() });
  }

  viewUser(user: User): void {
    this.selectedUser = user;
  }

  closeDetail(): void {
    this.selectedUser = null;
  }

  get tierBadgeClass(): Record<string, string> {
    return { 'FREE': 'badge-ghost', 'BASIC': 'badge-info', 'PREMIUM': 'badge-warning', 'VIP': 'badge-secondary' };
  }
}
