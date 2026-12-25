import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderKanban,
  Grid3x3,
  Headphones,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Smartphone,
  Users,
  Layers,
  X,
} from 'lucide-react';
import { AuthUser, Language, NavRoute } from '../types/portal';
import { TRANSLATIONS } from '../data/i18n';
import { getRolePolicy } from '../utils/rbac';
import { HawassaEmblem } from './LoginView';

interface SidebarProps {
  activeRoute: NavRoute;
  onNavigate: (route: Exclude<NavRoute, 'citation-detail'>) => void;
  language: Language;
  user: AuthUser;
  onSignOut: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  openDisputeCount: number;
  overdueCount: number;
}

interface NavItemDef {
  id: Exclude<NavRoute, 'citation-detail'>;
  icon: typeof LayoutDashboard;
  badge?: number;
}

export function Sidebar({
  activeRoute,
  onNavigate,
  language,
  user,
  onSignOut,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  openDisputeCount,
  overdueCount,
}: SidebarProps) {
  const t = TRANSLATIONS[language];
  const policy = getRolePolicy(user.role);

  const allGroups: { title: string; items: NavItemDef[] }[] = [
    {
      title: t.navGroups.operations,
      items: [
        { id: 'dashboard', icon: LayoutDashboard },
        { id: 'telebirr', icon: Smartphone },
        { id: 'citations', icon: FileText, badge: overdueCount > 0 ? overdueCount : undefined },
        { id: 'drivers', icon: Users },
      ],
    },
    {
      title: t.navGroups.reference,
      items: [
        { id: 'catalogs', icon: BookOpen },
        { id: 'categories', icon: Layers },
        { id: 'matrix', icon: Grid3x3 },
      ],
    },
    {
      title: t.navGroups.services,
      items: [
        { id: 'cases', icon: FolderKanban, badge: openDisputeCount > 0 ? openDisputeCount : undefined },
        { id: 'helpdesk', icon: Headphones },
        { id: 'calendar', icon: CalendarDays },
        { id: 'news', icon: Newspaper },
      ],
    },
  ];

  // Strictly filter navigation items to ONLY those permitted for the current role
  const visibleGroups = allGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => policy.allowedRoutes.includes(item.id)),
    }))
    .filter((group) => group.items.length > 0);

  const effectiveActive = activeRoute === 'citation-detail' ? 'citations' : activeRoute;

  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const renderContent = (isMobile: boolean) => {
    const isNarrow = collapsed && !isMobile;

    return (
      <div className="flex h-full flex-col border-r border-[#E2E8E5] bg-white">
        {/* Brand Header */}
        <div className={`flex h-16 shrink-0 items-center border-b border-[#E2E8E5] ${isNarrow ? 'justify-center px-2' : 'justify-between px-4'}`}>
          <button
            type="button"
            onClick={() => {
              onNavigate('dashboard');
              if (isMobile) onCloseMobile();
            }}
            className="flex items-center gap-2.5 overflow-hidden text-left"
          >
            <HawassaEmblem className="h-8 w-8" />
            {!isNarrow && (
              <div className="min-w-0">
                <span className="block truncate text-[14px] font-semibold leading-tight tracking-tight text-slate-900 whitespace-nowrap">
                  {t.brandTitle}
                </span>
                <span
                  className="block truncate text-[11px] font-semibold leading-tight"
                  style={{ color: policy.badgeColor }}
                >
                  {policy.shortLabel}
                </span>
              </div>
            )}
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              className={`rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 ${isNarrow ? 'hidden' : 'inline-flex'}`}
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation Links (Strictly Role-Scoped) */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Role navigation">
          {visibleGroups.map((group) => (
            <div key={group.title}>
              {!isNarrow && (
                <p className="mb-1.5 px-2.5 text-[11px] font-medium text-slate-400">{group.title}</p>
              )}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = effectiveActive === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate(item.id);
                          if (isMobile) onCloseMobile();
                        }}
                        title={isNarrow ? t.nav[item.id] : undefined}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                          isNarrow ? 'justify-center' : 'justify-between'
                        } ${
                          active
                            ? 'font-semibold'
                            : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                        style={
                          active
                            ? { backgroundColor: policy.badgeBg, color: policy.badgeColor }
                            : undefined
                        }
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                          {!isNarrow && <span className="truncate whitespace-nowrap">{t.nav[item.id]}</span>}
                        </span>
                        {!isNarrow && item.badge !== undefined && (
                          <span className="tabular-nums text-[11px] font-semibold opacity-80">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Expand button when collapsed */}
        {isNarrow && (
          <div className="flex justify-center border-t border-[#E2E8E5] py-2">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              aria-label="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Account Footer */}
        <div className="shrink-0 border-t border-[#E2E8E5] p-3">
          {!isNarrow ? (
            <div className="flex items-center gap-2.5 px-1.5 py-1">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                style={{ backgroundColor: policy.badgeColor }}
              >
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-900">{user.name}</p>
                <p className="truncate text-[11px] text-slate-500">
                  {user.role} · {user.badgeNumber}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center py-1">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white"
                style={{ backgroundColor: policy.badgeColor }}
                title={`${user.name} (${user.role})`}
              >
                {initials}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onSignOut}
            title={isNarrow ? t.actions.signOut : undefined}
            className={`mt-2 flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 ${
              isNarrow ? 'justify-center' : ''
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!isNarrow && <span>{t.actions.signOut} / Switch role</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`no-print hidden shrink-0 transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[72px]' : 'w-[252px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderContent(false)}</div>
      </aside>

      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/40" onClick={onCloseMobile} aria-hidden="true" />
          <aside className="relative z-10 h-full w-[264px] max-w-[82vw]">{renderContent(true)}</aside>
        </div>
      )}
    </>
  );
}
