export type Role = "donor" | "volunteer" | "admin";
export type UserStatus = "active" | "blocked";
export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
export type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  role: Role;
  status: UserStatus;
}

export interface DonationRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: DonationStatus;
  donorId?: string;
  donorName?: string;
  donorEmail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicDonation {
  id: string;
  recipientName: string;
  district: string;
  upazila: string;
  bloodGroup: BloodGroup;
  date: string;
  time: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Fund {
  id: string;
  userName: string;
  amount: number;
  date: string;
  paymentStatus: "pending" | "success" | "failed" | string;
  transactionId?: string;
}

export interface SiteContent {
  key: string;
  value: string | string[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}
