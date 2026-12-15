import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../../shared/services/user.service';
import { AuthService } from '../../../shared/services/auth.service';
import { ChatService } from '../../../shared/services/chat.service';
import { MatchService } from '../../../shared/services/match.service';
import { UserSearchCriteria } from '../../../shared/models/profile.model';

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.css']
})
export class SearchComponent implements OnInit {
  criteria: UserSearchCriteria = {
    page: 0,
    size: 20
  };

  results: any[] = [];
  totalPages = 0;
  totalElements = 0;
  currentPage = 0;
  loading = false;
  showFilters = false;
  userId: number = 0;

  maritalStatuses = [
    { value: 'SINGLE', label: 'Célibataire' },
    { value: 'MARRIED', label: 'Marié(e)' },
    { value: 'DIVORCED', label: 'Divorcé(e)' },
    { value: 'WIDOWED', label: 'Veuf/Veuve' },
    { value: 'ENGAGED', label: 'Fiancé(e)' }
  ];

  sortOptions = [
    { value: 'createdAt', label: 'Date d\'inscription' },
    { value: 'lastActiveAt', label: 'Dernière activité' }
  ];

  constructor(
    private userService: UserService,
    private auth: AuthService,
    private chatService: ChatService,
    private matchService: MatchService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.auth.currentUser$.subscribe(user => {
      if (user) this.userId = user.userId;
    });
    this.search();
  }

  search(): void {
    this.loading = true;
    this.criteria.page = this.currentPage;
    this.userService.searchProfiles(this.criteria).subscribe({
      next: (res) => {
        this.results = res.content || [];
        this.totalPages = res.totalPages || 0;
        this.totalElements = res.totalElements || 0;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  applyFilters(): void {
    this.currentPage = 0;
    this.search();
  }

  resetFilters(): void {
    this.criteria = { page: 0, size: 20 };
    this.currentPage = 0;
    this.search();
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.search();
    }
  }

  getPageRange(): number[] {
    const range: number[] = [];
    const start = Math.max(0, this.currentPage - 2);
    const end = Math.min(this.totalPages - 1, this.currentPage + 2);
    for (let i = start; i <= end; i++) range.push(i);
    return range;
  }

  updateMaritalStatus(status: string, event: any): void {
    if (!this.criteria.maritalStatuses) this.criteria.maritalStatuses = [];
    if (event.target.checked) {
      this.criteria.maritalStatuses.push(status as any);
    } else {
      this.criteria.maritalStatuses = this.criteria.maritalStatuses.filter(s => s !== status);
    }
  }

  messageUser(profile: any): void {
    if (!profile?.userId || profile.userId === this.userId) return;
    this.chatService.createConversation([this.userId, profile.userId]).subscribe({
      next: (conv) => this.router.navigate(['/chat', conv.id]),
      error: (err) => console.error('Failed to create conversation', err)
    });
  }

  subscribeUser(profile: any): void {
    if (!profile?.userId || profile.userId === this.userId) return;
    this.matchService.swipe(profile.userId, 'LIKE').subscribe({
      next: () => profile._subscribed = true,
      error: (err) => console.error('Failed to subscribe', err)
    });
  }
}
