export interface TourGuideProfile {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  licenseNumber: string;
  licenseType: string;
  travelAgency?: string;
  spokenLanguages: string;
  referralCode: string;
  tier: string;
  commissionBonusRate: number;
  totalSalesGmv: number;
  totalCommissionEarned: number;
  availableBalance: number;
  pendingCommissionBalance: number;
  status: string;
}

export interface GroupSession {
  id: number;
  tourGuideId: number;
  tourGuideName?: string;
  groupCode: string;
  tourName: string;
  visitorCount: number;
  targetLanguage: string;
  activeFrom: string;
  activeTo: string;
  qrCodeUrl: string;
  status: 'ACTIVE' | 'COMPLETED' | 'EXPIRED';
  notes?: string;
  createdAt: string;
}

export interface CreateGroupSessionRequest {
  tourName: string;
  visitorCount?: number;
  targetLanguage?: string;
  activeHours?: number;
  notes?: string;
}

export interface GroupSessionPublicDto {
  groupCode: string;
  tourName: string;
  guideName?: string;
  targetLanguage: string;
  activeTo: string;
  active: boolean;
  referralCode?: string;
  notes?: string;
}

export interface TourGuideStats {
  totalSessions: number;
  activeSessions: number;
  totalVisitorsServed: number;
  totalSalesGmv: number;
  totalCommissionEarned: number;
  availableBalance: number;
  pendingCommissionBalance: number;
  tier: string;
  commissionBonusRate: number;
}
