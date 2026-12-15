import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../shared/services/auth.service';
import { COUNTRIES, CARD_TYPES, detectCardType, formatCardNumber } from '../../../shared/data/countries.data';
import { RegisterRequest } from '../../../shared/models/user.model';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  step = 1;
  error = '';
  loading = false;
  cardType = '';
  countries = COUNTRIES;
  cardTypes = CARD_TYPES;

  registerForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      fullName: ['', Validators.required],
      country: ['', Validators.required],
      phoneCode: ['', Validators.required],
      phone: ['', [Validators.required, Validators.minLength(4)]],
      cardNumber: [''],
      cardName: [''],
      cardExpiry: [''],
      cardCvc: [''],
      acceptTerms: [false]
    });
  }

  get f() { return this.registerForm.controls; }

  onCardInput(): void {
    const val = this.registerForm.get('cardNumber')?.value || '';
    const formatted = formatCardNumber(val);
    this.registerForm.get('cardNumber')?.setValue(formatted, { emitEvent: false });
    this.cardType = detectCardType(formatted);
  }

  onCountryChange(): void {
    const country = this.countries.find(c => c.code === this.registerForm.get('country')?.value);
    if (country) {
      this.registerForm.get('phoneCode')?.setValue(country.phoneCode);
    }
  }

  combinePhone(): string {
    const code = this.registerForm.get('phoneCode')?.value || '';
    const num = this.registerForm.get('phone')?.value || '';
    return `${code} ${num}`.trim();
  }

  nextStep(): void {
    if (this.f['email'].invalid || this.f['password'].invalid || this.f['fullName'].invalid || this.f['country'].invalid || this.f['phone'].invalid) {
      this.error = 'Veuillez remplir tous les champs obligatoires';
      return;
    }
    this.error = '';
    this.step++;
  }

  prevStep(): void {
    this.error = '';
    this.step--;
  }

  onSubmit(): void {
    this.loading = true;
    this.error = '';

    const payload: RegisterRequest = {
      email: this.f['email'].value,
      password: this.f['password'].value,
      fullName: this.f['fullName'].value,
      phone: this.combinePhone(),
      countryCode: this.registerForm.get('country')?.value || '',
      gender: 'OTHER'
    };

    this.auth.register(payload).subscribe({
      next: () => this.router.navigate(['/subscription']),
      error: (err) => {
        this.error = err.error?.message || "Erreur lors de l'inscription";
        this.loading = false;
      }
    });
  }
}