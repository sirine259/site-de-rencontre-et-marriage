export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  countryCode: string;
  gender: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  userId: number;
  email: string;
  fullName: string;
  phone: string;
  countryCode: string;
  gender: string;
  role: string;
  subscriptionTier: string;
  hasAccess: boolean;
}

export interface User {
  id: number;
  email: string;
  fullName: string;
  phone: string;
  countryCode: string;
  gender: string;
  role: Role;
  subscriptionTier: SubscriptionTier;
  emailVerified: boolean;
  profileCompleted: boolean;
  enabled: boolean;
  createdAt: string;
}

export type Role = 'USER' | 'ADMIN' | 'MODERATOR';
export type SubscriptionTier = 'FREE' | 'BASIC' | 'PREMIUM' | 'VIP';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER';
export type MaritalStatus = 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED' | 'SEPARATED';

export interface AdminStats {
  totalUsers: number;
  totalRevenue: number;
  activeSubscriptions: number;
  newUsersToday: number;
  totalConversations: number;
  totalMessages: number;
  maleUsers: number;
  femaleUsers: number;
  usersByCountry: { [key: string]: number };
  usersBySubscriptionTier: { [key: string]: number };
}

export interface AdminUser extends User {
  accountNonLocked: boolean;
  lastLoginAt: string;
  messageCount: number;
  matchCount: number;
}

export interface Country {
  code: string;
  name: string;
  phoneCode: string;
  flag: string;
}
