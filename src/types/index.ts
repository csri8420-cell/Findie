export type ItemType = 'lost' | 'found';
export type ItemStatus = 'active' | 'returned' | 'claimed';

export type Category =
  | 'Electronics'
  | 'ID & Cards'
  | 'Keys & Fobs'
  | 'Bags & Backpacks'
  | 'Books & Notes'
  | 'Clothing & Apparel'
  | 'Accessories & Jewelry'
  | 'Water Bottles'
  | 'Sports & Gear'
  | 'Other';

export type CampusZone =
  | 'North Campus'
  | 'South Campus'
  | 'Central Quad'
  | 'Dormitories'
  | 'Sports Complex'
  | 'Off-Campus Nearby';

export interface ReporterContact {
  name: string;
  email: string;
  phone?: string;
  studentId?: string;
  preferredContact: 'email' | 'phone' | 'any';
  departmentOrDorm?: string;
}

export interface LostFoundItem {
  id: string;
  ownerId?: string;
  reporterName?: string;
  departmentOrDorm?: string;
  isPublic?: boolean;
  isDemoPreview?: boolean;
  type: ItemType;
  title: string;
  category: Category;
  description: string;
  date: string;
  time?: string;
  location: string;
  campusZone: CampusZone;
  imageUrl: string;
  status: ItemStatus;
  contact: ReporterContact;
  currentHoldingLocation?: string;
  verificationQuestion?: string;
  rewardBounty?: string;
  createdAt: number;
  updatedAt?: number;
}

export interface ItemPrivateContact {
  ownerId: string;
  email: string;
  phone?: string;
  studentId?: string;
  preferredContact: 'email' | 'phone' | 'any';
}

export interface FilterOptions {
  searchQuery: string;
  type: 'all' | 'lost' | 'found';
  category: string;
  campusZone: string;
  status: 'all' | 'active' | 'returned';
  sortBy: 'newest' | 'oldest';
}

export interface ClaimRequest {
  id: string;
  itemId: string;
  itemOwnerId?: string;
  claimantId?: string;
  claimantName: string;
  claimantEmail: string;
  claimantPhone: string;
  proofDetails: string;
  status?: 'pending' | 'approved' | 'declined';
  timestamp: number;
}

export type NotificationType =
  | 'potential_match'
  | 'item_found_alert'
  | 'claim_received'
  | 'message_received'
  | 'status_update';

export interface AppNotification {
  id: string;
  recipientId: string;
  senderId: string;
  senderName: string;
  type: NotificationType;
  title: string;
  message: string;
  itemId: string;
  relatedItemId?: string;
  matchScore?: number;
  holdingLocation?: string;
  senderContactNote?: string;
  read: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  departmentOrDorm?: string;
  phone?: string;
}
