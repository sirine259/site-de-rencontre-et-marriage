import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../shared/services/auth.service';
import { UserService } from '../../../shared/services/user.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  profile: any = null;
  loading = true;
  saving = false;
  isEditing = false;
  isOwnProfile = false;
  userId: number | null = null;
  currentUserId: number | null = null;
  userInitial = '';

  maritalStatuses = [
    { value: 'SINGLE', label: 'Célibataire' },
    { value: 'MARRIED', label: 'Marié(e)' },
    { value: 'DIVORCED', label: 'Divorcé(e)' },
    { value: 'WIDOWED', label: 'Veuf/Veuve' },
    { value: 'ENGAGED', label: 'Fiancé(e)' }
  ];

  genders = [
    { value: 'MALE', label: 'Homme' },
    { value: 'FEMALE', label: 'Femme' },
    { value: 'OTHER', label: 'Autre' }
  ];

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private userService: UserService,
    private route: ActivatedRoute
  ) {
    this.profileForm = this.fb.group({
      fullName: ['', Validators.required],
      dateOfBirth: [''],
      gender: [''],
      maritalStatus: [''],
      bio: [''],
      occupation: [''],
      education: [''],
      religion: [''],
      country: [''],
      city: [''],
      motherTongue: [''],
      caste: [''],
      income: [''],
      height: [''],
      diet: [''],
      smoke: [''],
      drink: [''],
      children: ['']
    });
  }

  ngOnInit(): void {
    this.auth.currentUser$.subscribe(user => {
      if (user) this.currentUserId = user.userId;
    });

    const profileId = this.route.snapshot.paramMap.get('id');
    if (profileId) {
      this.userId = parseInt(profileId);
      this.loadProfile(this.userId);
    } else {
      this.auth.currentUser$.subscribe(user => {
        if (user) {
          this.userId = user.userId;
          this.loadProfile(user.userId);
        }
      });
    }
  }

  private loadProfile(id: number): void {
    this.isOwnProfile = this.currentUserId !== null && this.currentUserId === id;
    this.userService.getProfileById(id).subscribe({
      next: (profile) => {
        this.profile = profile;
        this.userInitial = (profile.fullName || '?').charAt(0).toUpperCase();
        this.profileForm.patchValue(profile);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        if (this.isOwnProfile) {
          this.isEditing = true;
        }
      }
    });
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (this.profile) {
      this.profileForm.patchValue(this.profile);
    }
  }

  onSubmit(): void {
    if (this.profileForm.invalid) return;
    this.saving = true;
    const request = this.profileForm.value;

    this.userService.updateProfile(request).subscribe({
      next: (saved) => {
        this.profile = saved;
        this.isEditing = false;
        this.saving = false;
      },
      error: () => {
        this.saving = false;
      }
    });
  }

  formatStatus(status: string): string {
    if (!status) return '';
    return status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }
}
