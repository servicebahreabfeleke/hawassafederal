export type Language = 'en' | 'am' | 'sid';

export type NavRoute =
  | 'dashboard'
  | 'citations'
  | 'citation-detail'
  | 'drivers'
  | 'catalogs'
  | 'categories'
  | 'matrix'
  | 'telebirr'
  | 'helpdesk'
  | 'cases'
  | 'calendar'
  | 'news';

export type PaymentStatus = 'paid' | 'grace' | 'overdue' | 'contested';

export type TimeframeFilter = 'today' | 'week' | 'month' | 'year' | 'all';

export type RoadUserCategoryId =
  | 'private'
  | 'public_transport'
  | 'commercial'
  | 'bajaj_moto'
  | 'special'
  | 'pedestrian'
  | 'animal_cart';

export type PlateCode = 1 | 2 | 3 | 4 | 5 | 0; // 0 = non-motorized / pedestrian

export type SubCity =
  | 'Tabor'
  | 'Mehal Ketema'
  | 'Haik Dar'
  | 'Misrak'
  | 'Menaheria'
  | 'Bahil Adarash'
  | 'Addis-Moyale Highway';

export type UserRole = 'Administrator' | 'Field Inspector' | 'Treasury Officer';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  badgeNumber: string;
  subCity: SubCity;
}

export interface RoadUserCategory {
  id: RoadUserCategoryId;
  labelEn: string;
  labelAm: string;
  labelSid: string;
  defaultPlateCode: PlateCode;
  fineMultiplier: number;
  descriptionEn: string;
  descriptionAm: string;
  color: string;
}

export interface ViolationCatalogItem {
  code: string;
  sectionRef: string;
  titleEn: string;
  titleAm: string;
  categoryGroup: 'Licensing & Docs' | 'Speed & Signals' | 'Safety & Loading' | 'Road Conduct' | 'Mechanical';
  severity: 'Minor' | 'Moderate' | 'Major' | 'Critical';
  baseFineEtb: number;
  demeritPoints: number;
  applicableCategories: RoadUserCategoryId[];
  overloadingAllowed?: boolean;
  perExcessUnitEtb?: number;
}

export interface CitationTimelineEntry {
  id: string;
  timestamp: string;
  actor: string;
  event: string;
  detail: string;
}

export interface Citation {
  id: string;
  refNo: string;
  issuedAt: string; // ISO date string
  dueDate: string; // 10 days after issuedAt
  paidAt?: string;
  paymentChannel?: 'Telebirr SuperApp' | 'Telebirr USSD' | 'CBE Birr';
  paymentRef?: string;
  categoryId: RoadUserCategoryId;
  subCity: SubCity;
  checkpoint: string;
  officerName: string;
  officerBadge: string;
  // Driver / Offender
  driverName: string;
  driverPhone: string;
  licenseNumber: string;
  vehicleOwner: string;
  confiscatedDocument: string;
  documentReleased: boolean;
  // Vehicle
  plateCode: PlateCode;
  regionAm: string;
  regionEn: string;
  plateNumber: string;
  vehicleMakeModel: string;
  serviceType: string;
  transitRoute: string;
  transitAssociation: string;
  capacity: number;
  actualLoad: number;
  // Violation & Schedule B Calc
  violationCode: string;
  violationTitleEn: string;
  violationTitleAm: string;
  baseFineEtb: number;
  overloadingSurchargeEtb: number;
  repeatOffenseMultiplier: number;
  subtotalEtb: number;
  lateFeeEtb: number;
  totalEtb: number;
  demeritPoints: number;
  status: PaymentStatus;
  notes: string;
  timeline: CitationTimelineEntry[];
}

export interface DisputeCase {
  id: string;
  caseNumber: string;
  type: 'dispute' | 'helpdesk';
  citationRef?: string;
  submittedBy: string;
  phone: string;
  subject: string;
  description: string;
  status: 'Open' | 'Under Review' | 'Upheld' | 'Dismissed' | 'Resolved';
  priority: 'Standard' | 'High' | 'Urgent';
  assignedTo: string;
  createdAt: string;
  resolutionNote?: string;
}

export interface CalendarEventItem {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  type: 'Hearing' | 'Checkpoint' | 'Grace Deadline' | 'Briefing';
  location: string;
  notes: string;
}

export interface NewsBulletin {
  id: string;
  title: string;
  category: 'Proclamation' | 'Corridor Notice' | 'Safety Campaign' | 'Payment Update';
  date: string;
  author: string;
  summary: string;
  body: string;
  pinned?: boolean;
}

export interface PortalState {
  citations: Citation[];
  catalog: ViolationCatalogItem[];
  cases: DisputeCase[];
  events: CalendarEventItem[];
  news: NewsBulletin[];
}
