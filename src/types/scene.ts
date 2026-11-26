export type VerificationStatus =
  | 'Officially confirmed'
  | 'Community reported'
  | 'Not verified';

export type TicketTier = 'GA' | 'VIP' | 'Fanpit' | 'Seating' | 'Other';

export type PhotoCategory = 'GA' | 'VIP' | 'Fanpit' | 'Stage' | 'Crowd' | 'Outfits';

export type EventCategory =
  | 'Concerts'
  | 'Electronic Music'
  | 'Festivals'
  | 'Techno'
  | 'House'
  | 'Pop'
  | 'Hip-Hop'
  | 'Indie'
  | 'Bollywood'
  | 'Comedy'
  | 'Cultural Events'
  | 'College Festivals'
  | 'Live Music'
  | 'Other Experiences';

export type IndianCity =
  | 'Delhi NCR'
  | 'Mumbai'
  | 'Bangalore'
  | 'Hyderabad'
  | 'Pune'
  | 'Goa'
  | 'Chandigarh'
  | 'Jaipur'
  | 'Kolkata'
  | 'Chennai'
  | 'Other Indian cities';

export interface StageZoneInfo {
  id: string;
  label: string;
  type: 'stage' | 'ticket' | 'facility';
  ticketTier?: TicketTier;
  description: string;
  viewingAngle?: string;
  crowdDensity?: string;
  verification: VerificationStatus;
}

export interface StageLayoutData {
  isVerifiedLayout: boolean;
  layoutNotes: string;
  layoutImageUrl?: string;
  zones: StageZoneInfo[];
}

export interface MetroTransportInfo {
  nearestStation: string;
  metroLine: string;
  walkingDistance: string;
  recommendedExit: string;
  exitVerified: VerificationStatus;
  lastMetroInfo: string;
  lastMetroVerified: VerificationStatus;
  cabDropoff: string;
  cabPickup: string;
  trafficNotes: string;
  parkingAvailable: string;
  parkingArea: string;
  parkingPaid: string;
  exitCongestionTips: string;
  departureStrategy: string;
}

export interface VenueDetailsInfo {
  address: string;
  addressVerified: VerificationStatus;
  openingHours: string;
  entryGates: string;
  foodAndDrinks: string;
  washrooms: string;
  waterStations: string;
  accessibility: string;
  emergencyExits: string;
  nearbyCafes: string;
  nearbyHotels: string;
  afterEventTransport: string;
  detailsVerified: VerificationStatus;
}

export interface EventFAQ {
  question: string;
  answer: string;
  verification: VerificationStatus;
}

export interface SceneEvent {
  id: string;
  slug: string;
  title: string;
  artists: string[];
  date: string; // YYYY-MM-DD
  time: string;
  endTime?: string;
  venueId: string;
  venueName: string;
  city: IndianCity;
  category: EventCategory;
  eventType: string;
  priceMin: number;
  priceMax: number;
  isFree: boolean;
  ageRestriction: string;
  description: string;
  posterUrl: string;
  ticketUrl: string;
  ticketProvider: string;
  affiliateTag?: string;
  officialUrl?: string;
  verificationStatus: VerificationStatus;
  isFeatured: boolean;
  isSponsored: boolean;
  isTrending: boolean;
  isSoldOut?: boolean;
  isDemoData: boolean;
  stageLayout: StageLayoutData;
  metroInfo: MetroTransportInfo;
  venueDetails: VenueDetailsInfo;
  faqs: EventFAQ[];
  viewCount: number;
  ticketClickCount: number;
  savedCount: number;
  createdBy: string;
}

export interface SceneVenue {
  id: string;
  slug: string;
  name: string;
  city: IndianCity;
  address: string;
  capacity: string;
  verificationStatus: VerificationStatus;
  metroInfo: MetroTransportInfo;
  venueDetails: VenueDetailsInfo;
  stageLayout: StageLayoutData;
  isDemoData: boolean;
}

export interface SceneGuide {
  id: string;
  slug: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  content: string;
  coverImage: string;
  city?: string;
}

export interface ReviewRatings {
  artistPerformance: number;
  soundQuality: number;
  crowdExperience: number;
  organisation: number;
  entryManagement: number;
  stageVisibility: number;
  valueForMoney: number;
}

export interface SceneReview {
  id: string;
  eventId: string;
  userId: string;
  authorName: string;
  authorPhoto?: string;
  ticketCategory: TicketTier;
  overallRating: number;
  ratings: ReviewRatings;
  comment: string;
  photoUrls: string[];
  reviewLabel: 'Verified attendee' | 'Community review' | 'New review';
  helpfulCount: number;
  createdAtMs: number;
}

export interface ReviewComment {
  id: string;
  reviewId: string;
  eventId: string;
  userId: string;
  authorName: string;
  body: string;
  createdAtMs: number;
}

export interface ScenePhoto {
  id: string;
  eventId: string;
  userId: string;
  authorName: string;
  category: PhotoCategory;
  imageUrl: string;
  caption: string;
  likesCount: number;
  createdAtMs: number;
}

export interface CommunityPost {
  id: string;
  userId: string;
  authorName: string;
  authorPhoto?: string;
  eventId?: string;
  city: string;
  postType: 'Discussion' | 'Question' | 'Meetup';
  title: string;
  body: string;
  createdAtMs: number;
}

export interface PostComment {
  id: string;
  postId: string;
  userId: string;
  authorName: string;
  body: string;
  createdAtMs: number;
}

export interface EventAttendee {
  id: string;
  eventId: string;
  userId: string;
  displayName: string;
  photoURL?: string;
  ticketTier: TicketTier;
  createdAtMs: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  preferredCities: string[];
  favouriteArtists: string[];
  preferredGenres: string[];
  showAttendingPublicly: boolean;
  notificationsEnabled: boolean;
  blockedUserIds: string[];
  role: 'user' | 'admin';
}

export interface ContentReport {
  id: string;
  reporterId: string;
  targetType: 'review' | 'photo' | 'post' | 'user';
  targetId: string;
  reason: string;
  details?: string;
  status: 'open' | 'reviewed' | 'resolved';
  createdAtMs: number;
}

export interface PromoterRequest {
  id: string;
  userId: string;
  organiserName: string;
  contactEmail: string;
  eventName: string;
  city: string;
  packageType: 'Featured Placement' | 'Sponsored Card' | 'Verified Venue Audit' | 'Full Campaign';
  message?: string;
  status: 'pending' | 'contacted' | 'closed';
  createdAtMs: number;
}
