
export enum UserRole {
  ADMIN = 'ADMIN',
  INFLUENCER = 'INFLUENCER',
  BRAND = 'BRAND',
  MEDIATOR = 'MEDIATOR'
}

export enum CampaignStatus {
  PENDING = 'PENDING', // Waiting for approval/payment
  APPROVED = 'APPROVED', // Live
  REJECTED = 'REJECTED',
  COMPLETED = 'COMPLETED',
  PAUSED = 'PAUSED'
}

export enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export type ApplicationStatus = 'APPLIED' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED' | 'CHANGES_REQUESTED' | 'APPROVED';
export type PaymentStatus = 'UNPAID' | 'PAID';
export type TransactionStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export type CampaignType = 'ECOMMERCE_REVIEW' | 'PAID_COLLAB';
export type FulfillmentType = 'BRAND_SENDS' | 'INFLUENCER_BUYS';

export type VerificationStatus = 'IDLE' | 'PENDING' | 'APPROVED' | 'REJECTED';
export type PartnerStatus = 'IDLE' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVOKED';

export interface AppInstall {
  deviceId: string;
  platform: 'android' | 'ios' | 'web';
  appVersion: string;
  installDate: string;
  lastActive: string; // ISO String
  lastActiveTimestamp: number; // For easy sorting/filtering
  ip?: string;
  userAgent?: string;
  status: 'Active' | 'Churned' | 'Online'; // Churned = inactive > 30 days
}

export interface VerificationRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: UserRole;
  amount: number;
  upiId: string;
  transactionId: string;
  screenshotUrl?: string;
  status: VerificationStatus;
  submittedAt: string;
}

export interface PartnerRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userInstagram: string;
  referralCount: number;
  status: PartnerStatus;
  submittedAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: 'approved' | 'blocked';
  joinedAt: string;
  bio?: string;
  
  // Verification
  isVerified?: boolean;
  verificationStatus?: VerificationStatus;
  verificationSource?: 'MANUAL' | 'PAYMENT' | 'REFERRAL'; // How they got verified
  isPublicProfile?: boolean; // New: Controls public visibility
  
  // Partner Badge
  partnerStatus?: PartnerStatus;
  partnerBadge?: boolean; // Requested field
  partnerApprovedAt?: string; // Requested field
  partnerRequest?: boolean; // Flag to indicate active request
  partnerRevoked?: boolean; // Flag if badge was taken away

  // Referral System
  referralCode?: string; // Usually userId
  referredBy?: string; // ID of the user who referred this user
  referralCount?: number; // Number of valid influencers referred

  // Social Media - Basic
  instagram?: string; // Username
  youtube?: string;   // Channel Link or Name
  twitter?: string;   // Profile Link or Handle
  followers?: number; // Instagram Followers Count
  
  // Social Media - Extended
  username?: string;      // Platform Username (Unique ID style)
  instagramLink?: string; // Full Profile Link
  youtubeLink?: string;
  facebook?: string;      // Page Name
  facebookLink?: string;  // Page Link
  twitterLink?: string;

  // Contact
  whatsapp: string; 
  
  // Location & Demographics
  city?: string; 
  state?: string;
  country?: string;
  languages?: string[];

  // Professional
  niche?: string;
  contentTypes?: string[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text?: string;
  imageUrl?: string;
  timestamp: number; // Converted from Firestore Timestamp
  read: boolean;
}

export interface ChatSession {
  id: string;
  participants: string[]; // [userId1, userId2]
  participantNames: Record<string, string>; // {userId: "Name"}
  lastMessage: string;
  lastMessageTime: any; // Firestore Timestamp
  unreadCounts?: Record<string, number>; // {userId: count}
  createdAt: any;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image: string;
  status: 'DRAFT' | 'PUBLISHED';
  publishedAt?: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  campaignId?: string;
  brandId: string;
  brandName?: string;
  amount: number; // Always in INR
  paymentMethod: string;
  utr: string;
  status: TransactionStatus;
  receivedBy: string; // "FameUpMedia"
  verifiedBy?: string; // Admin ID
  createdAt: string;
}

export interface InfluencerPayout {
  id: string;
  influencerId: string;
  influencerName: string;
  campaignId: string;
  campaignTitle: string;
  amount: number; // INR
  paymentStatus: PaymentStatus;
  paidBy: 'ADMIN';
  paidAt?: string;
  createdAt: string;
}

export interface CampaignDeliverable {
  id: string; // Unique ID for keying
  platform: string; // 'Instagram' | 'YouTube' | 'Facebook' | 'X'
  contentType: string; // 'Reel' | 'Post' | 'Story' | 'Video' | 'Shorts'
  count: number;
}

export interface Campaign {
  id: string;
  brandId?: string; // Optional if created by Mediator without Brand account
  brandName: string; // Manual input or from profile
  
  // Mediator Fields
  mediatorId?: string;
  mediatorName?: string;
  commission?: number; // % or Fixed Amount set by Admin

  createdAt: string;
  status: CampaignStatus;
  paymentStatus?: PaymentStatus;
  applicants: string[];

  // SECTION 1: BASIC
  title: string;
  campaignType: CampaignType;
  brandContactWhatsapp: string; // Mandatory for Admin support
  
  // SECTION 2: PRODUCT / BRAND
  marketplace?: string;
  productName?: string;
  productLink?: string;
  productPrice?: number;
  productCategory?: string;
  fulfillmentType?: FulfillmentType;
  
  brandWebsite?: string;
  campaignObjective?: string;

  // SECTION 3: INFLUENCER REQS
  minFollowers: string;
  influencerCategory: string; // Primary category
  location: string; // Legacy field
  targetCities?: string[]; // New: Specific cities
  targetNiches?: string[]; // New: Multiple niches
  language: string;
  targetGender?: 'ALL' | 'MALE' | 'FEMALE';
  targetInfluencerCount?: number;

  // SECTION 4: CONTENT REQS (Structured)
  platform: string[]; 
  deliverables: CampaignDeliverable[]; 
  
  // SECTION 5: GUIDELINES (Detailed)
  description?: string; // Rich text / multiline
  guidelines?: string;
  dos?: string[]; // Bullet points
  donts?: string[]; // Bullet points
  
  hashtags: string;
  mentions: string;
  captionGuidelines: string;

  // SECTION 6: PROOF & TIMELINE
  proofType?: 'LINK_ONLY' | 'SCREENSHOT_ONLY' | 'BOTH';
  submissionDeadline: string;
  reworkAllowed: boolean;

  // SECTION 7: PAYMENT
  budget: number; // Total Budget to be paid to Admin
  payoutPerInfluencer: number; // Calculated or Fixed

  // SECTION 8: TIMELINE
  applicationEndDate: string;
  campaignEndDate: string;
}

export interface ContentSubmission {
  id: string;
  type: 'LINK' | 'IMAGE';
  platform: string; // Instagram, Youtube, Amazon, etc.
  url: string;
  caption?: string; // Review text or note
  submittedAt: string;
  deliverableId?: string; // To link back to specific requirement
}

export interface Application {
  id: string;
  campaignId: string;
  influencerId: string;
  influencerName: string;
  influencerEmail: string;
  influencerWhatsapp?: string;
  influencerInstagram?: string;
  influencerCity?: string; // Snapshot for brand visibility
  influencerIsVerified?: boolean; // Snapshot of verification status
  status: ApplicationStatus;
  
  submissions?: ContentSubmission[]; 
  brandFeedback?: string; 

  // Legacy fields
  contentLink?: string;
  proofLink?: string; 
  
  appliedAt: string;
}

export interface SmmService {
  id: string;
  name: string;
  category: string;
  pricePer1k: number; // INR
  isActive?: boolean;
}

export interface SmmOrder {
  id: string;
  userId: string;
  userEmail: string;
  serviceId: string;
  serviceName: string;
  link: string;
  quantity: number;
  cost: number; // INR
  status: OrderStatus;
  createdAt: string;
}

export interface PlatformSettings {
  allowRegistration: boolean;
  maintenanceMode: boolean;
}
