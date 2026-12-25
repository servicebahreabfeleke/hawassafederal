/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ShieldAlert, X } from 'lucide-react';
import {
  AuthUser,
  CalendarEventItem,
  Citation,
  DisputeCase,
  Language,
  NavRoute,
  NewsBulletin,
  PortalState,
  RoadUserCategoryId,
  ViolationCatalogItem,
} from './types/portal';
import { INITIAL_PORTAL_STATE } from './data/seedData';
import { canAccessRoute, getRolePolicy } from './utils/rbac';
import { LoginView } from './components/LoginView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { InspectorDashboardView } from './components/InspectorDashboardView';
import { TreasuryDashboardView } from './components/TreasuryDashboardView';
import { CitationsView } from './components/CitationsView';
import { CitationDetailView } from './components/CitationDetailView';
import { IssueCitationModal } from './components/IssueCitationModal';
import { TelebirrSimulatorView } from './components/TelebirrSimulatorView';
import { DriverProfilesView } from './components/DriverProfilesView';
import { ViolationCatalogsView } from './components/ViolationCatalogsView';
import { RoadUserCategoriesView } from './components/RoadUserCategoriesView';
import { ViolationMatrixView } from './components/ViolationMatrixView';
import { CasesHelpDeskView } from './components/CasesHelpDeskView';
import { CalendarView } from './components/CalendarView';
import { NewsView } from './components/NewsView';

const STORAGE_KEY = 'hawassa_traffic_portal_v2_state';
const AUTH_KEY = 'hawassa_traffic_portal_v2_auth';

function loadInitialState(): PortalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PortalState;
      if (Array.isArray(parsed.citations) && Array.isArray(parsed.catalog)) {
        return parsed;
      }
    }
  } catch {
    // fallback to seed state
  }
  return INITIAL_PORTAL_STATE;
}

function loadInitialUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (raw) return JSON.parse(raw) as AuthUser;
  } catch {
    // ignore
  }
  return null;
}

export default function App() {
  const [state, setState] = useState<PortalState>(loadInitialState);
  const [user, setUser] = useState<AuthUser | null>(loadInitialUser);
  const [language, setLanguage] = useState<Language>('en');
  const [activeRoute, setActiveRoute] = useState<NavRoute>('dashboard');
  const [selectedCitationId, setSelectedCitationId] = useState<string | null>(null);
  const [citationsCategoryPreset, setCitationsCategoryPreset] = useState<RoadUserCategoryId | 'all'>('all');
  const [citationsResetKey, setCitationsResetKey] = useState(0);
  const [telebirrPresetId, setTelebirrPresetId] = useState<string | undefined>(undefined);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [issueModalPreset, setIssueModalPreset] = useState<{
    open: boolean;
    categoryId?: RoadUserCategoryId;
    violationCode?: string;
  }>({ open: false });
  const [toast, setToast] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage quota ignored
    }
  }, [state]);

  useEffect(() => {
    try {
      if (user) localStorage.setItem(AUTH_KEY, JSON.stringify(user));
      else localStorage.removeItem(AUTH_KEY);
    } catch {
      // ignore
    }
  }, [user]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const selectedCitation = useMemo(
    () => state.citations.find((c) => c.id === selectedCitationId) ?? null,
    [state.citations, selectedCitationId]
  );

  const openDisputeCount = useMemo(
    () => state.cases.filter((c) => c.type === 'dispute' && (c.status === 'Open' || c.status === 'Under Review')).length,
    [state.cases]
  );

  const overdueCount = useMemo(
    () => state.citations.filter((c) => c.status === 'overdue').length,
    [state.citations]
  );

  if (!user) {
    return (
      <LoginView
        language={language}
        onChangeLanguage={setLanguage}
        onSignIn={(authUser) => {
          setUser(authUser);
          setActiveRoute('dashboard');
          setSelectedCitationId(null);
          setIssueModalPreset({ open: false });
        }}
      />
    );
  }

  const policy = getRolePolicy(user.role);

  const handleNavigate = (route: Exclude<NavRoute, 'citation-detail'>) => {
    if (!canAccessRoute(user.role, route)) {
      showToast(`Restricted: ${user.role} cannot access that module.`);
      return;
    }
    setActiveRoute(route);
    if (route === 'citations') {
      setCitationsCategoryPreset('all');
      setCitationsResetKey((k) => k + 1);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewCitation = (id: string) => {
    if (!policy.canViewCitationDetail) return;
    setSelectedCitationId(id);
    setActiveRoute('citation-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewCitationByRef = (refNo: string) => {
    const match = state.citations.find((c) => c.refNo === refNo);
    if (match) {
      handleViewCitation(match.id);
    } else {
      showToast(`Citation ${refNo} not found.`);
    }
  };

  const handleOpenCitationsFiltered = (categoryId?: RoadUserCategoryId) => {
    if (!canAccessRoute(user.role, 'citations')) return;
    setCitationsCategoryPreset(categoryId ?? 'all');
    setCitationsResetKey((k) => k + 1);
    setActiveRoute('citations');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTelebirr = (citationId?: string) => {
    if (!policy.canSettlePayment) {
      showToast('Restricted: Only Treasury Officers can process payments.');
      return;
    }
    setTelebirrPresetId(citationId);
    setActiveRoute('telebirr');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenIssueModal = (categoryId?: RoadUserCategoryId, violationCode?: string) => {
    if (!policy.canIssueCitation) {
      showToast('Restricted: Your role cannot issue citations.');
      return;
    }
    setIssueModalPreset({ open: true, categoryId, violationCode });
  };

  const handleCreateCitation = (newCitation: Citation) => {
    if (!policy.canIssueCitation) return;
    setState((prev) => ({
      ...prev,
      citations: [newCitation, ...prev.citations],
    }));
    setIssueModalPreset({ open: false });
    setSelectedCitationId(newCitation.id);
    setActiveRoute('citation-detail');
    showToast(`Citation ${newCitation.refNo} issued and SMS queued.`);
  };

  const handleDeleteCitation = (id: string) => {
    if (!policy.canDeleteCitation) {
      showToast('Restricted: Only Administrators can delete citations.');
      return;
    }
    setState((prev) => ({
      ...prev,
      citations: prev.citations.filter((c) => c.id !== id),
    }));
    showToast('Citation removed from ledger.');
  };

  const handleSettleCitation = (
    citationId: string,
    channel: 'Telebirr SuperApp' | 'Telebirr USSD' | 'CBE Birr',
    paymentRef: string,
    payerPhone: string
  ) => {
    if (!policy.canSettlePayment) return;
    const paidAt = '2026-12-24T11:00:00Z';
    setState((prev) => ({
      ...prev,
      citations: prev.citations.map((c) => {
        if (c.id !== citationId) return c;
        return {
          ...c,
          status: 'paid',
          paidAt,
          paymentChannel: channel,
          paymentRef,
          documentReleased: c.confiscatedDocument !== 'None' ? true : c.documentReleased,
          timeline: [
            ...c.timeline,
            {
              id: `t-${Date.now()}`,
              timestamp: paidAt,
              actor: `${channel} (${user.name})`,
              event: 'Payment settled',
              detail: `Ref ${paymentRef} from ${payerPhone} · ${c.totalEtb.toLocaleString()} ETB reconciled.`,
            },
          ],
        };
      }),
    }));
    showToast(`Payment settled (${paymentRef}) via ${channel}.`);
  };

  const handleToggleDocumentReleased = (citationId: string) => {
    if (!policy.canReleaseDocument) {
      showToast('Restricted: Only Administrators or Treasury Officers can release documents.');
      return;
    }
    setState((prev) => ({
      ...prev,
      citations: prev.citations.map((c) => {
        if (c.id !== citationId) return c;
        const nextVal = !c.documentReleased;
        return {
          ...c,
          documentReleased: nextVal,
          timeline: [
            ...c.timeline,
            {
              id: `t-${Date.now()}`,
              timestamp: '2026-12-24T11:15:00Z',
              actor: user.name,
              event: nextVal ? 'Document released' : 'Document hold restored',
              detail: `${c.confiscatedDocument} marked as ${nextVal ? 'released to driver' : 'retained'}.`,
            },
          ],
        };
      }),
    }));
    showToast('Document custody status updated.');
  };

  const handleFileDisputeFromCitation = (citation: Citation) => {
    if (!policy.canFileDispute) return;
    const newCase: DisputeCase = {
      id: `case-${Date.now()}`,
      caseNumber: `DSP-2026-${Math.floor(100 + Math.random() * 899)}`,
      type: 'dispute',
      citationRef: citation.refNo,
      submittedBy: citation.driverName,
      phone: citation.driverPhone,
      subject: `Appeal for citation ${citation.refNo} (${citation.violationCode})`,
      description: `Dispute initiated from Charge Sheet for ${citation.violationTitleEn}. Late fee accrual paused pending review.`,
      status: 'Open',
      priority: 'High',
      assignedTo: 'Legal Officer Rahel B.',
      createdAt: '2026-12-24T11:20:00Z',
    };
    setState((prev) => ({
      ...prev,
      cases: [newCase, ...prev.cases],
      citations: prev.citations.map((c) =>
        c.id === citation.id
          ? {
              ...c,
              status: 'contested',
              timeline: [
                ...c.timeline,
                {
                  id: `t-${Date.now()}`,
                  timestamp: '2026-12-24T11:20:00Z',
                  actor: user.name,
                  event: 'Dispute opened',
                  detail: `Case ${newCase.caseNumber} filed; accrual paused pending tribunal review.`,
                },
              ],
            }
          : c
      ),
    }));
    showToast(`Dispute ${newCase.caseNumber} opened.`);
    setActiveRoute('cases');
  };

  const handleAddOrdinance = (item: ViolationCatalogItem) => {
    if (!policy.canManageCatalog) return;
    setState((prev) => ({ ...prev, catalog: [item, ...prev.catalog] }));
    showToast(`Ordinance ${item.code} added to catalog.`);
  };

  const handleAddCase = (c: DisputeCase) => {
    setState((prev) => ({ ...prev, cases: [c, ...prev.cases] }));
    showToast(`${c.caseNumber} created.`);
  };

  const handleUpdateCaseStatus = (id: string, status: DisputeCase['status'], resolutionNote?: string) => {
    setState((prev) => ({
      ...prev,
      cases: prev.cases.map((c) => (c.id === id ? { ...c, status, resolutionNote: resolutionNote ?? c.resolutionNote } : c)),
    }));
    showToast(`Case status updated to ${status}.`);
  };

  const handleAddEvent = (ev: CalendarEventItem) => {
    if (!policy.canScheduleEvents) return;
    setState((prev) => ({ ...prev, events: [...prev.events, ev] }));
    showToast('Event added to enforcement calendar.');
  };

  const handleAddNews = (item: NewsBulletin) => {
    if (!policy.canPublishNews) return;
    setState((prev) => ({ ...prev, news: [item, ...prev.news] }));
    showToast('Bulletin published.');
  };

  const handleConfirmReset = () => {
    if (!policy.canResetDemo) return;
    setState(INITIAL_PORTAL_STATE);
    localStorage.removeItem(STORAGE_KEY);
    setActiveRoute('dashboard');
    setSelectedCitationId(null);
    setConfirmReset(false);
    showToast('Demo data restored to default records.');
  };

  const isRouteAllowed = canAccessRoute(user.role, activeRoute);

  return (
    <div className="flex min-h-screen bg-[#F6F8F7] text-[#0F172A]">
      <Sidebar
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        language={language}
        user={user}
        onSignOut={() => {
          setUser(null);
          setActiveRoute('dashboard');
          setSelectedCitationId(null);
          setIssueModalPreset({ open: false });
        }}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        openDisputeCount={openDisputeCount}
        overdueCount={overdueCount}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeRoute={activeRoute}
          selectedCitationRef={selectedCitation?.refNo}
          userRole={user.role}
          language={language}
          onChangeLanguage={setLanguage}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigateCitation={handleViewCitation}
          onResetDemoData={() => setConfirmReset(true)}
          citations={state.citations}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {!isRouteAllowed ? (
            <section className="mx-auto mt-12 max-w-md rounded-xl border border-[#E2E8E5] bg-white p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FEE2E2] text-[#991B1B]">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <h1 className="mt-4 text-lg font-semibold text-slate-900">Access restricted</h1>
              <p className="mt-2 text-sm text-slate-600">
                Your current role (<strong>{user.role}</strong>) does not have permission to open this module. Log out to switch to an authorized portal.
              </p>
              <button
                type="button"
                onClick={() => handleNavigate('dashboard')}
                className="mt-6 rounded-lg bg-[#0B5D4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08493A]"
              >
                Return to {policy.shortLabel}
              </button>
            </section>
          ) : (
            <>
              {/* Role-Specific Dashboards */}
              {activeRoute === 'dashboard' && user.role === 'Administrator' && (
                <DashboardView
                  citations={state.citations}
                  language={language}
                  onIssueCitation={() => handleOpenIssueModal()}
                  onViewCitation={handleViewCitation}
                  onOpenCitationsFiltered={handleOpenCitationsFiltered}
                />
              )}

              {activeRoute === 'dashboard' && user.role === 'Field Inspector' && (
                <InspectorDashboardView
                  user={user}
                  citations={state.citations}
                  catalog={state.catalog}
                  events={state.events}
                  language={language}
                  onIssueCitation={handleOpenIssueModal}
                  onViewCitation={handleViewCitation}
                  onOpenCitations={() => handleNavigate('citations')}
                  onOpenDrivers={() => handleNavigate('drivers')}
                  onOpenCalendar={() => handleNavigate('calendar')}
                />
              )}

              {activeRoute === 'dashboard' && user.role === 'Treasury Officer' && (
                <TreasuryDashboardView
                  user={user}
                  citations={state.citations}
                  language={language}
                  onOpenTelebirr={handleOpenTelebirr}
                  onViewCitation={handleViewCitation}
                  onOpenCitations={() => handleNavigate('citations')}
                />
              )}

              {activeRoute === 'citations' && (
                <CitationsView
                  key={citationsResetKey}
                  citations={state.citations}
                  language={language}
                  userRole={user.role}
                  initialCategoryFilter={citationsCategoryPreset}
                  onViewCitation={handleViewCitation}
                  onIssueCitation={() => handleOpenIssueModal()}
                  onOpenTelebirr={handleOpenTelebirr}
                  onDeleteCitation={handleDeleteCitation}
                />
              )}

              {activeRoute === 'citation-detail' && selectedCitation && (
                <CitationDetailView
                  citation={selectedCitation}
                  language={language}
                  userRole={user.role}
                  onBack={() => handleNavigate('citations')}
                  onPayNow={handleOpenTelebirr}
                  onToggleDocumentReleased={handleToggleDocumentReleased}
                  onFileDispute={handleFileDisputeFromCitation}
                />
              )}

              {activeRoute === 'telebirr' && (
                <TelebirrSimulatorView
                  key={telebirrPresetId ?? 'default'}
                  citations={state.citations}
                  initialCitationId={telebirrPresetId}
                  onSettleCitation={handleSettleCitation}
                  onViewCitation={handleViewCitation}
                />
              )}

              {activeRoute === 'drivers' && (
                <DriverProfilesView citations={state.citations} onViewCitation={handleViewCitation} />
              )}

              {activeRoute === 'catalogs' && (
                <ViolationCatalogsView
                  catalog={state.catalog}
                  canManage={policy.canManageCatalog}
                  onAddOrdinance={handleAddOrdinance}
                />
              )}

              {activeRoute === 'categories' && (
                <RoadUserCategoriesView
                  citations={state.citations}
                  onFilterByCategory={(catId) => handleOpenCitationsFiltered(catId)}
                />
              )}

              {activeRoute === 'matrix' && (
                <ViolationMatrixView
                  catalog={state.catalog}
                  onQuickIssue={(categoryId, violationCode) =>
                    handleOpenIssueModal(categoryId, violationCode)
                  }
                />
              )}

              {(activeRoute === 'cases' || activeRoute === 'helpdesk') && (
                <CasesHelpDeskView
                  mode={activeRoute}
                  cases={state.cases}
                  citations={state.citations}
                  onAddCase={handleAddCase}
                  onUpdateStatus={handleUpdateCaseStatus}
                  onViewCitationByRef={handleViewCitationByRef}
                />
              )}

              {activeRoute === 'calendar' && (
                <CalendarView
                  key={user.role}
                  events={state.events}
                  canSchedule={policy.canScheduleEvents}
                  defaultFilterType={
                    user.role === 'Field Inspector'
                      ? 'Checkpoint'
                      : user.role === 'Treasury Officer'
                      ? 'Grace Deadline'
                      : 'all'
                  }
                  onAddEvent={handleAddEvent}
                />
              )}

              {activeRoute === 'news' && (
                <NewsView
                  news={state.news}
                  canPublish={policy.canPublishNews}
                  onAddNews={handleAddNews}
                />
              )}
            </>
          )}
        </main>

        <footer className="no-print mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8E5] bg-white px-4 py-3 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>
            © 2026 Hawassa City Administration · {policy.portalName}
          </span>
          <span>FDRE Proclamation 1274/2022 &amp; Regulation 557/2024</span>
        </footer>
      </div>

      {/* Issue Citation Modal (Admin & Field Inspector only) */}
      {issueModalPreset.open && policy.canIssueCitation && (
        <IssueCitationModal
          catalog={state.catalog}
          officer={user}
          initialCategoryId={issueModalPreset.categoryId}
          initialViolationCode={issueModalPreset.violationCode}
          onClose={() => setIssueModalPreset({ open: false })}
          onCreate={handleCreateCitation}
        />
      )}

      {/* Reset Demo Confirmation (Admin only) */}
      {confirmReset && policy.canResetDemo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-xl border border-[#E2E8E5] bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold text-slate-900">Reset demo dataset?</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              All newly issued citations, Telebirr payments, and added cases will reset to the initial Hawassa seed records.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-[#E2E8E5] bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded-lg bg-[#0B5D4A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#08493A]"
              >
                Restore defaults
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-lg border border-[#0B5D4A]/20 bg-[#0D211C] px-4 py-3 text-xs font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-1 text-slate-400 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
