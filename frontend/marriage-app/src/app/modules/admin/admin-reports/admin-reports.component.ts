import { Component } from '@angular/core';

interface Report {
  id: number;
  reporterName: string;
  reportedName: string;
  reason: string;
  description: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
}

@Component({
  selector: 'app-admin-reports',
  templateUrl: './admin-reports.component.html'
})
export class AdminReportsComponent {
  reports: Report[] = [
    { id: 1, reporterName: 'Marie Dupont', reportedName: 'Jean Martin', reason: 'Profil suspect', description: 'Ce profil utilise des photos qui ne semblent pas être les siennes.', status: 'pending', createdAt: '2026-07-25T10:30:00' },
    { id: 2, reporterName: 'Sarah Benali', reportedName: 'Pierre Durand', reason: 'Messages inappropriés', description: 'Envoie des messages non sollicités.', status: 'pending', createdAt: '2026-07-24T14:15:00' },
    { id: 3, reporterName: 'Ahmed Alami', reportedName: 'Luc Bernard', reason: 'Faux profil', description: 'Profil probablement fictif.', status: 'resolved', createdAt: '2026-07-20T09:00:00' },
  ];

  filterStatus = 'all';

  get filteredReports(): Report[] {
    if (this.filterStatus === 'all') return this.reports;
    return this.reports.filter(r => r.status === this.filterStatus);
  }

  resolveReport(id: number): void {
    const report = this.reports.find(r => r.id === id);
    if (report) report.status = 'resolved';
  }

  dismissReport(id: number): void {
    const report = this.reports.find(r => r.id === id);
    if (report) report.status = 'dismissed';
  }

  get pendingCount(): number {
    return this.reports.filter(r => r.status === 'pending').length;
  }
}
