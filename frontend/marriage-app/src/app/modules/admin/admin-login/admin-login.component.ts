import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../../shared/services/auth.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-admin-login',
  templateUrl: './admin-login.component.html'
})
export class AdminLoginComponent {
  loginForm: FormGroup;
  error = '';
  loading = false;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private auth: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      username: ['admin', [Validators.required]],
      password: ['admin123', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) return;
    this.loading = true;
    this.error = '';

    this.http.post<any>(environment.apiUrl + '/auth/admin-login', {
      email: this.loginForm.value.username,
      password: this.loginForm.value.password
    }).subscribe({
      next: (response) => {
        this.auth.setCurrentUser(response);
        this.router.navigate(['/admin']);
      },
      error: () => {
        this.error = 'Identifiants administrateur incorrects';
        this.loading = false;
      }
    });
  }
}
