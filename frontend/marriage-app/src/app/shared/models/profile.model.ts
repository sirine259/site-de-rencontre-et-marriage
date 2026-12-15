import { Gender, MaritalStatus } from './user.model';

export interface UserProfile {
  id: number;
  userId: number;
  fullName: string;
  headline?: string;
  bio?: string;
  dateOfBirth?: string;
  gender?: string;
  maritalStatus?: MaritalStatus;
  religion?: string;
  caste?: string;
  motherTongue?: string;
  education?: string;
  occupation?: string;
  income?: string;
  city?: string;
  state?: string;
  country?: string;
  height?: string;
  diet?: string;
  smoke?: string;
  drink?: string;
  children?: string;
  photos?: string[];
  completionPercentage?: number;
  createdAt: Date;
}

export interface UserProfileRequest {
  fullName?: string;
  headline?: string;
  bio?: string;
  dateOfBirth?: string;
  gender?: string;
  maritalStatus?: MaritalStatus;
  religion?: string;
  caste?: string;
  motherTongue?: string;
  education?: string;
  occupation?: string;
  income?: string;
  city?: string;
  state?: string;
  country?: string;
  height?: string;
  diet?: string;
  smoke?: string;
  drink?: string;
  children?: string;
}

export interface UserSearchCriteria {
  minAge?: number;
  maxAge?: number;
  gender?: Gender;
  maritalStatus?: MaritalStatus;
  maritalStatuses?: MaritalStatus[];
  country?: string;
  city?: string;
  state?: string;
  religion?: string;
  caste?: string;
  motherTongue?: string;
  language?: string;
  education?: string;
  occupation?: string;
  income?: string;
  hasChildren?: boolean;
  wantsChildren?: boolean;
  verified?: boolean;
  activeThisWeek?: boolean;
  newProfile?: boolean;
  keyword?: string;
  latitude?: number;
  longitude?: number;
  maxDistance?: number;
  sortBy?: string;
  sortDirection?: string;
  page?: number;
  size?: number;
}
