export type AttendanceStatus = "hadir" | "tidak_hadir" | "masih_ragu";

export interface CouplePerson {
  shortName: string;
  fullName: string;
  titlePrefix: string;
  childOrder: string;
  parents: string;
  instagramHandle: string;
  instagramUrl: string;
  portraitSrc: string;
}

export interface WeddingEventItem {
  id: string;
  title: string;
  dayLabel: string;
  dateLabel: string;
  timeLabel: string;
  venueName: string;
  address: string;
  mapsUrl: string;
  calendarUrl: string;
  isLimited?: boolean;
  limitedNote?: string;
}

export interface LoveStoryItem {
  id: string;
  phase: string;
  date: string;
  title: string;
  description: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  aspectClass?: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountHolder: string;
  accentGradient: string;
}

export interface GiftAddress {
  recipientName: string;
  phone: string;
  address: string;
  note: string;
}

export interface GuestInfo {
  slug: string;
  name: string;
  tableNumber: string;
  seatNumber: string;
  qrCodeValue: string;
  vipGroup: string;
}

export interface AudioTrack {
  title: string;
  src: string;
}

export interface WishEntry {
  id: string;
  guestName: string;
  attendance: AttendanceStatus;
  guestCount: number;
  message: string;
  createdAt: string;
}

export interface WeddingInvitationData {
  slug: string;
  themeName: string;
  coupleDisplayTitle: string;
  monogramInitials: [string, string];
  eventDateIso: string;
  eventDateLabel: string;
  heroImageSrc: string;
  quote: {
    arabic?: string;
    text: string;
    source: string;
  };
  openingPrayer: string;
  bride: CouplePerson;
  groom: CouplePerson;
  events: WeddingEventItem[];
  liveStream?: {
    platform: string;
    handle: string;
    description: string;
    url: string;
  };
  loveStories?: LoveStoryItem[];
  gallery: GalleryItem[];
  youtubeHighlightId: string;
  bankAccounts: BankAccount[];
  qrisImageHint?: string;
  giftAddress: GiftAddress;
  closingMessage: string;
  invitedByFamilies: string[];
  defaultGuest: GuestInfo;
  guestDirectory: GuestInfo[];
  initialWishes: WishEntry[];
}
