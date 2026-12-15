import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../../shared/services/admin.service';

@Component({
  selector: 'app-admin-overview',
  templateUrl: './admin-overview.component.html'
})
export class AdminOverviewComponent implements OnInit {
  stats: any = null;
  loading = true;

  constructor(private admin: AdminService) {}

  ngOnInit(): void {
    this.admin.getStats().subscribe({
      next: (data) => { this.stats = data; this.loading = false; },
      error: () => this.loading = false
    });
  }

  getTopCountries(): { name: string; count: number }[] {
    if (!this.stats?.usersByCountry) return [];
    return Object.entries(this.stats.usersByCountry)
      .map(([name, count]) => ({ name, count: count as number }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }
}
