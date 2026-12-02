"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  Link2,
  Menu,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  Users,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { useSaasStore } from "@/context/saas-store";
import { fetchStudents } from "@/lib/api-client";
import type { NavSection, Student } from "@/types/saas";

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const PAGE_TITLES: Record<NavSection, string> = {
  dashboard: "Dashboard",
  contacts: "Students & Contacts",
  campaigns: "Campaigns & Broadcasts",
  inbox: "Quick Send & Inbox",
  templates: "Message Templates",
  analytics: "Analytics & Reports",
  connections: "WhatsApp Connections",
  settings: "Settings",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    activeNav,
    setActiveNav,
    setSelectedCampaignId,
    analytics,
    campaigns,
    conversations,
    workspace,
    backendError,
    refreshAll,
    setCreateCampaignOpen,
    openChatWithStudent,
    toastMessage,
  } = useSaasStore();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchMatches, setSearchMatches] = useState<Student[]>([]);
  const [showAlerts, setShowAlerts] = useState(false);

  const totalStudents = analytics?.totalStudents ?? 0;
  const whatsappConnected = workspace?.whatsappConnected ?? false;
  const connectedPhone = workspace?.connectedPhone ?? "Not linked";
  const instituteName = workspace?.instituteName ?? "EduPulse Academy";

  const unreadInbox = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unread, 0),
    [conversations],
  );
  const activeSending = useMemo(
    () => campaigns.filter((c) => c.status === "SENDING").length,
    [campaigns],
  );

  useEffect(() => {
    const q = globalQuery.trim();
    const timer = setTimeout(() => {
      if (q.length < 2) {
        setSearchMatches([]);
        return;
      }
      void fetchStudents({ search: q, page: 1, pageSize: 6 })
        .then((res) => setSearchMatches(res.items))
        .catch(() => setSearchMatches([]));
    }, 200);
    return () => clearTimeout(timer);
  }, [globalQuery]);

  const navItems: NavItem[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    {
      id: "contacts",
      label: "Contacts",
      icon: Users,
      badge:
        totalStudents >= 1000
          ? `${(totalStudents / 1000).toFixed(1)}k`
          : String(totalStudents),
    },
    {
      id: "inbox",
      label: "Inbox",
      icon: MessageSquare,
      badge: unreadInbox > 0 ? String(unreadInbox) : undefined,
    },
    {
      id: "campaigns",
      label: "Campaigns",
      icon: Send,
      badge: activeSending > 0 ? "Live" : undefined,
    },
    { id: "templates", label: "Templates", icon: FileText },
    { id: "connections", label: "Connections", icon: Link2 },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const handleNavClick = (id: NavSection) => {
    setActiveNav(id);
    if (id !== "campaigns") {
      setSelectedCampaignId(null);
    }
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#f7faf8] text-slate-900">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-white border-r border-[#e5ece8] flex flex-col transition-all duration-200 ${
          collapsed ? "w-[78px]" : "w-[248px]"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#eef2ef]">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-[#16a34a] flex items-center justify-center text-white shadow-sm shrink-0">
              <MessageSquare className="w-5 h-5 fill-white/15" />
            </div>
            {!collapsed && (
              <div className="flex items-center gap-1.5 truncate">
                <span className="font-bold text-[17px] tracking-tight text-slate-900">
                  WhatsBoost
                </span>
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                  LIVE DB
                </span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="hidden lg:flex w-7 h-7 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[14px] font-medium transition-all ${
                  active
                    ? "bg-[#16a34a] text-white shadow-sm shadow-emerald-600/20"
                    : "text-slate-600 hover:bg-[#f1f6f3] hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      active ? "text-white" : "text-slate-500"
                    }`}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && item.badge && (
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      active
                        ? "bg-white/20 text-white"
                        : item.badge === "Live"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#eef2ef]">
          <div
            className={`flex items-center gap-3 p-2.5 rounded-xl bg-[#f8fbf9] border border-[#e8efe9] ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-[#16a34a] text-white font-bold text-sm flex items-center justify-center shrink-0">
              {instituteName.slice(0, 1).toUpperCase()}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-slate-900 truncate">
                  {instituteName}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  Supabase DB • {totalStudents.toLocaleString()} Students
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-[#e5ece8] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
              {PAGE_TITLES[activeNav]}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="relative hidden md:block w-72 lg:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="Search student name, ID, or +94 77..."
                className="w-full pl-9 pr-8 py-2 text-sm bg-[#f6f9f7] border border-[#e2eae5] rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all"
              />
              {globalQuery && (
                <button
                  type="button"
                  onClick={() => setGlobalQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {searchFocused && globalQuery.trim().length >= 2 && (
                <div className="absolute left-0 right-0 mt-2 bg-white border border-[#e2eae5] rounded-2xl shadow-xl overflow-hidden z-50">
                  <div className="px-3.5 py-2 bg-[#f8fbf9] border-b border-[#eef2ef] flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      PostgreSQL Student Lookup
                    </span>
                    <button
                      type="button"
                      onMouseDown={() => handleNavClick("contacts")}
                      className="text-[11px] font-semibold text-emerald-700 hover:underline"
                    >
                      Open Contacts →
                    </button>
                  </div>
                  {searchMatches.length === 0 ? (
                    <div className="p-4 text-sm text-slate-500 text-center">
                      No students matched &ldquo;{globalQuery}&rdquo;
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                      {searchMatches.map((s) => (
                        <div
                          key={s.id}
                          className="px-3.5 py-2.5 flex items-center justify-between hover:bg-emerald-50/50 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {s.name}{" "}
                              <span className="text-xs font-mono text-slate-400">
                                {s.studentCode}
                              </span>
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {s.phone} • {s.batch}
                            </p>
                          </div>
                          <button
                            type="button"
                            onMouseDown={() => {
                              void openChatWithStudent(s);
                              setGlobalQuery("");
                            }}
                            className="shrink-0 ml-2 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white text-xs font-semibold transition-colors"
                          >
                            Message
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleNavClick("connections")}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                whatsappConnected
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                  : "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
              }`}
            >
              {whatsappConnected ? (
                <>
                  <Wifi className="w-3.5 h-3.5" />
                  <span>WA Connected ({connectedPhone})</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>Sandbox Mode</span>
                </>
              )}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowAlerts((v) => !v)}
                className="relative w-9 h-9 rounded-xl border border-[#e2eae5] bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50"
              >
                <Bell className="w-4 h-4" />
                {activeSending > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500" />
                )}
              </button>
              {showAlerts && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#e2eae5] rounded-2xl shadow-xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Live Backend Status
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAlerts(false)}
                      className="text-xs text-slate-400 hover:text-slate-600"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
                      <p className="font-semibold text-slate-800">
                        {totalStudents.toLocaleString()} Students in PostgreSQL
                      </p>
                      <p className="text-slate-600 mt-0.5">
                        {campaigns.length} campaigns • {activeSending} active
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setCreateCampaignOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-sm font-semibold shadow-sm shadow-emerald-600/20 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Campaign</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto space-y-4">
          {backendError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-800">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>
                  Backend API unreachable ({backendError}). Ensure NestJS is
                  running on port 3001.
                </span>
              </div>
              <button
                type="button"
                onClick={() => void refreshAll()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-rose-200 font-semibold hover:bg-rose-100"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          )}
          {children}
        </main>
      </div>

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-lg flex items-center gap-2.5 text-sm font-medium">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
