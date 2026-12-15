import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../../shared/services/admin.service';

@Component({
  selector: 'app-admin-revenue',
  templateUrl: './admin-revenue.component.html'
})
export class AdminRevenueComponent implements OnInit {
  stats: any = null;
  loading = true;
  Math = Math;

  constructor(private admin: AdminService) {}

  ngOnInit(): void {
    this.admin.getStats().subscribe({
      next: (data) => { this.stats = data; this.loading = false; },
      error: () => this.loading = false
    });
  }
}
