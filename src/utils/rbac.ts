import { NavRoute, UserRole } from '../types/portal';

export interface RolePolicy {
  role: UserRole;
  portalName: string;
  shortLabel: string;
  badgeColor: string;
  badgeBg: string;
  description: string;
  demoEmail: string;
  demoName: string;
  demoBadge: string;
  allowedRoutes: Exclude<NavRoute, 'citation-detail'>[];
  canViewCitationDetail: boolean;
  canIssueCitation: boolean;
  canDeleteCitation: boolean;
  canSettlePayment: boolean;
  canExportReports: boolean;
  canReleaseDocument: boolean;
  canFileDispute: boolean;
  canManageCatalog: boolean;
  canPublishNews: boolean;
  canScheduleEvents: boolean;
  canResetDemo: boolean;
  canAccessTribunal: boolean;
}

export const ROLE_POLICIES: Record<UserRole, RolePolicy> = {
  Administrator: {
    role: 'Administrator',
    portalName: 'Admin Command Portal',
    shortLabel: 'Admin Portal',
    badgeColor: '#0B5D4A',
    badgeBg: '#E6F2EE',
    description: 'System-wide oversight, statutory catalogs, tribunal appeals, enforcement directives, and municipal analytics.',
    demoEmail: 'admin@hawassatraffic.gov.et',
    demoName: 'Abebe Kebede',
    demoBadge: 'HW-0001',
    allowedRoutes: [
      'dashboard',
      'citations',
      'drivers',
      'catalogs',
      'categories',
      'matrix',
      'cases',
      'helpdesk',
      'calendar',
      'news',
    ],
    canViewCitationDetail: true,
    canIssueCitation: true,
    canDeleteCitation: true,
    canSettlePayment: false,
    canExportReports: true,
    canReleaseDocument: true,
    canFileDispute: true,
    canManageCatalog: true,
    canPublishNews: true,
    canScheduleEvents: true,
    canResetDemo: true,
    canAccessTribunal: true,
  },
  'Field Inspector': {
    role: 'Field Inspector',
    portalName: 'Field Enforcement Portal',
    shortLabel: 'Field Portal',
    badgeColor: '#1E40AF',
    badgeBg: '#DBEAFE',
    description: 'Roadside citation issuance, live Schedule B calculator, plate & license lookup, and checkpoint patrol schedules.',
    demoEmail: 'dawit.b@hawassatraffic.gov.et',
    demoName: 'Insp. Dawit Bekele',
    demoBadge: 'HW-1042',
    allowedRoutes: [
      'dashboard',
      'citations',
      'drivers',
      'catalogs',
      'matrix',
      'calendar',
      'news',
    ],
    canViewCitationDetail: true,
    canIssueCitation: true,
    canDeleteCitation: false,
    canSettlePayment: false,
    canExportReports: false,
    canReleaseDocument: false,
    canFileDispute: false,
    canManageCatalog: false,
    canPublishNews: false,
    canScheduleEvents: false,
    canResetDemo: false,
    canAccessTribunal: false,
  },
  'Treasury Officer': {
    role: 'Treasury Officer',
    portalName: 'Treasury & Revenue Portal',
    shortLabel: 'Treasury Portal',
    badgeColor: '#92400E',
    badgeBg: '#FEF3C7',
    description: 'Telebirr & CBE Birr fine settlement, revenue reconciliation, document release verification, and payment support.',
    demoEmail: 'treasury@hawassatraffic.gov.et',
    demoName: 'Solomon Tadesse',
    demoBadge: 'HW-2015',
    allowedRoutes: [
      'dashboard',
      'telebirr',
      'citations',
      'categories',
      'helpdesk',
      'calendar',
      'news',
    ],
    canViewCitationDetail: true,
    canIssueCitation: false,
    canDeleteCitation: false,
    canSettlePayment: true,
    canExportReports: true,
    canReleaseDocument: true,
    canFileDispute: false,
    canManageCatalog: false,
    canPublishNews: false,
    canScheduleEvents: false,
    canResetDemo: false,
    canAccessTribunal: false,
  },
};

export function getRolePolicy(role: UserRole): RolePolicy {
  return ROLE_POLICIES[role];
}

export function canAccessRoute(role: UserRole, route: NavRoute): boolean {
  const policy = ROLE_POLICIES[role];
  if (route === 'citation-detail') {
    return policy.canViewCitationDetail;
  }
  return policy.allowedRoutes.includes(route);
}
