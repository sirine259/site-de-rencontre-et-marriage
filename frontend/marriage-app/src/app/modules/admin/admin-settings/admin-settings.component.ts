import { Component, OnInit } from '@angular/core';

interface SiteSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  supportEmail: string;
  maintenanceMode: boolean;
  registrationEnabled: boolean;
  emailVerificationRequired: boolean;
  maxPhotosPerUser: number;
  maxBioLength: number;
  defaultLanguage: string;
  termsUrl: string;
  privacyUrl: string;
  socialLinks: { facebook: string; instagram: string; twitter: string; tiktok: string };
  homepageTitle: string;
  homepageSubtitle: string;
}

@Component({
  selector: 'app-admin-settings',
  templateUrl: './admin-settings.component.html'
})
export class AdminSettingsComponent implements OnInit {
  settings: SiteSettings = this.getDefaultSettings();
  saveMessage = '';
  saving = false;

  ngOnInit(): void {
    this.loadSettings();
  }

  getDefaultSettings(): SiteSettings {
    return {
      siteName: 'RencontresCouples',
      siteDescription: 'La plateforme de rencontre pour trouver votre âme soeur',
      contactEmail: 'contact@rencontrescouples.com',
      supportEmail: 'support@rencontrescouples.com',
      maintenanceMode: false,
      registrationEnabled: true,
      emailVerificationRequired: false,
      maxPhotosPerUser: 6,
      maxBioLength: 500,
      defaultLanguage: 'fr',
      termsUrl: '',
      privacyUrl: '',
      socialLinks: { facebook: '', instagram: '', twitter: '', tiktok: '' },
      homepageTitle: 'Trouvez votre amour',
      homepageSubtitle: 'Rejoignez des milliers de personnes et trouvez la personne qui vous correspond'
    };
  }

  loadSettings(): void {
    const stored = localStorage.getItem('admin_site_settings');
    if (stored) {
      this.settings = { ...this.getDefaultSettings(), ...JSON.parse(stored) };
    }
  }

  save(): void {
    this.saving = true;
    localStorage.setItem('admin_site_settings', JSON.stringify(this.settings));
    setTimeout(() => {
      this.saving = false;
      this.saveMessage = 'Paramètres sauvegardés avec succès !';
      setTimeout(() => this.saveMessage = '', 3000);
    }, 500);
  }

  reset(): void {
    this.settings = this.getDefaultSettings();
    localStorage.removeItem('admin_site_settings');
  }
}
