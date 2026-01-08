import { Profile } from "next-auth";

export interface KeycloakProfile extends Profile {
  preferred_username?: string;
  given_name?: string;
  family_name?: string;
  user_type?: string;
  email?: string;
}

export interface UserRegistrationData {
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  userType?: string;
}

export interface UserStore {
  userDetail: UserDetail | null;
  loading: boolean;
  setUser: (userDetail: UserDetail | null) => void;
  setLoading: (loading: boolean) => void;
  setUserImage: (userImage: UploadImageResponse | null) => void;
  userImage: UploadImageResponse | null;
}

// Image
export interface UploadImageResponse {
  username?: string | null;
  image?: string | null;
  imageName?: string | null;
}

export interface UserDetail {
  userProfile: UserProfile;
  personalDetails: PersonalDetails;
  address: Address;
  loginDetails: LoginDetails;
  recoveryMilestones: RecoveryMilestone[];
  achievements: Achievement[];
  mentors: Mentor[];
  mentees: Mentee[];
}

export interface UserUpdateRequest {
  address: Address;
  personalDetails: PersonalDetails;
  userProfile: UserProfile;
}

export interface Achievement {
  id?: number;
  username?: string;
  title?: string;
  month?: string;
}

export interface Address {
  addressId: number;
  userId: number;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginDetails {
  userId: null;
  username: string;
  email: string;
  mobileNumber: string;
  createdAt: Date;
  updatedAt: Date;
  lastLoggedInAt: Date;
  loggedIn: boolean;
}

export interface Mentor {
  username: string;
  firstName: string;
  lastName: string;
  userType: string;
  aboutMe: string;
  country: null | string;
  profileImage: null | string;
  specialization: string;
}
export interface Mentee {
  username: string;
  firstName: string;
  lastName: string;
  userType: string;
  aboutMe: string;
  country: null | string;
  profileImage: null | string;
  specialization: string;
}

export interface PersonalDetails {
  personalDetailsId: number;
  userId: number;
  personalAddressId: null;
  injuryType: string;
  injuryDetails: string;
  yearsSinceInjury: number;
  yearsSinceRecovery: null;
  recoveryMilestones: RecoveryMilestone[];
  achievements: Achievement[];
  personalStory: string;
  conditionDetails: string;
  stageOfRecovery: string;
  mentorshipGoals: string;
  fitnessLevel: string;
  availabilityHoursPerWeek: number;
}

export interface RecoveryMilestone {
  id?: number;
  username?: null | string;
  title?: string;
  type?: string;
  date?: string;
}

export interface UserProfile {
  profileId: number;
  userId: number;
  userType: string;
  username: string;
  email: string;
  mobileNumber: string;
  phoneNumber1: null;
  phoneNumber2: null;
  firstName: string;
  middleName: string;
  lastName: string;
  suffix: string;
  prefix: string;
  gender: string;
  dateOfBirth: Date;
  country: null;
  locationId: null;
  personalId: null;
  aboutMe: string;
  tenantId: null;
}
export interface ProfileFormData {
  userProfile: {
    mobileNumber: string;
    phone1: string;
    phone2: string;
    firstName: string;
    middleName: string;
    lastName: string;
    suffix: string;
    prefix: string;
    gender: string;
    dateOfBirth: string | Date | null;
    aboutMe: string;
  };
  address: {
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
  };
  personalDetails: {
    injuryType: string;
    injuryDetails: string;
    yearsSinceInjury: number | string;
    yearsSinceRecovery: number | string;
    recoveryMilestones: RecoveryMilestone[];
    achievements: Achievement[];
    personalStory: string;
    conditionDetails: string;
    stageOfRecovery: string;
    mentorshipGoals: string;
    fitnessLevel: string;
    availabilityHoursPerWeek: number | string;
  };
}
