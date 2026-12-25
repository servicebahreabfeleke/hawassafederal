import React, { useState, useRef, useEffect } from 'react';
import { Bell, Globe, Menu, RotateCcw } from 'lucide-react';
import { Citation, Language, NavRoute, UserRole } from '../types/portal';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../data/i18n';
import { formatEtb, getDaysRemaining } from '../utils/calculations';
import { getRolePolicy } from '../utils/rbac';

interface TopBarProps {
  activeRoute: NavRoute;
  selectedCitationRef?: string;
  userRole: UserRole;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onOpenMobileMenu: () => void;
  onNavigateCitation: (id: string) => void;
  onResetDemoData: () => void;
  citations: Citation[];
}

export function TopBar({
  activeRoute,
  selectedCitationRef,
  userRole,
  language,
  onChangeLanguage,
  onOpenMobileMenu,
  onNavigateCitation,
  onResetDemoData,
  citations,
}: TopBarProps) {
  const t = TRANSLATIONS[language];
  const policy = getRolePolicy(userRole);
  const [notifOpen, setNotifOpen] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    if (notifOpen) {
      document.addEventListener('mousedown', handler);
    }
    return () => document.removeEventListener('mousedown', handler);
  }, [notifOpen]);

  // Role-specific alerts
  const alerts =
    userRole === 'Field Inspector'
      ? citations.filter((c) => c.confiscatedDocument !== 'None' && !c.documentReleased).slice(0, 6)
      : citations
          .filter((c) => c.status === 'overdue' || (c.status === 'grace' && getDaysRemaining(c.dueDate) <= 3))
          .slice(0, 6);

  const pageTitle =
    activeRoute === 'citation-detail'
      ? selectedCitationRef || 'Charge sheet'
      : t.nav[activeRoute];

  return (
    <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8E5] bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
      {/* Left: Mobile trigger + Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8E5] text-slate-600 hover:bg-slate-50 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav className="flex min-w-0 items-center gap-2 text-sm" aria-label="Breadcrumb">
          <span
            className="hidden rounded px-2 py-0.5 text-[11px] font-semibold sm:inline whitespace-nowrap"
            style={{ backgroundColor: policy.badgeBg, color: policy.badgeColor }}
          >
            {policy.shortLabel}
          </span>
          <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
            /
          </span>
          {activeRoute === 'citation-detail' && (
            <>
              <span className="text-slate-500 whitespace-nowrap">{t.nav.citations}</span>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
            </>
          )}
          <span className="truncate font-semibold text-slate-900 whitespace-nowrap">{pageTitle}</span>
        </nav>
      </div>

      {/* Right: Alerts + Admin-only Reset + Language */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {policy.canResetDemo && (
          <button
            type="button"
            onClick={onResetDemoData}
            className="hidden items-center gap-1.5 rounded-lg border border-[#E2E8E5] bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 sm:inline-flex whitespace-nowrap"
            title="Restore default sample data"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset demo</span>
          </button>
        )}

        {/* Role-Scoped Notifications Popover */}
        <div className="relative" ref={popRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8E5] bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
            aria-label={`Alerts (${alerts.length})`}
          >
            <Bell className="h-4 w-4" />
            {alerts.length > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#B91C1C]" aria-hidden="true" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-[#E2E8E5] bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-[#E2E8E5] px-4 py-3">
                <p className="text-xs font-semibold text-slate-900">
                  {userRole === 'Field Inspector' ? 'Held confiscated documents' : 'Due & overdue alerts'}
                </p>
                <span className="tabular-nums text-[11px] font-medium text-slate-500">{alerts.length} active</span>
              </div>
              <div className="max-h-72 divide-y divide-[#E2E8E5] overflow-y-auto">
                {alerts.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-slate-500">No active alerts.</p>
                ) : (
                  alerts.map((item) => {
                    const days = getDaysRemaining(item.dueDate);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onNavigateCitation(item.id);
                          setNotifOpen(false);
                        }}
                        className="flex w-full flex-col gap-0.5 px-4 py-3 text-left transition-colors hover:bg-slate-50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-900">{item.refNo}</span>
                          {userRole === 'Field Inspector' ? (
                            <span className="text-[11px] font-semibold text-[#92400E]">Doc held</span>
                          ) : (
                            <span
                              className={`text-[11px] font-semibold ${
                                item.status === 'overdue' ? 'text-[#991B1B]' : 'text-[#92400E]'
                              }`}
                            >
                              {item.status === 'overdue' ? 'Overdue' : `${Math.max(0, days)}d left`}
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-slate-600">
                          {userRole === 'Field Inspector'
                            ? `${item.driverName} · ${item.confiscatedDocument}`
                            : `${item.driverName} · ${formatEtb(item.totalEtb)}`}
                        </p>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8E5] bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-300">
          <Globe className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span className="sr-only">Language</span>
          <select
            value={language}
            onChange={(e) => onChangeLanguage(e.target.value as Language)}
            className="bg-transparent text-xs font-medium text-slate-800 focus:outline-none"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.nativeLabel}
              </option>
            ))}
          </select>
        </label>
      </div>
    </header>
  );
}
