"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  MessageSquare,
  Rocket,
  Send,
  TrendingUp,
  Trophy,
  UploadCloud,
  Users,
} from "lucide-react";
import { useSaasStore } from "@/context/saas-store";
import { MessageActivityChart } from "@/components/MessageActivityChart";
import { downloadAllCampaignsExcel } from "@/lib/export-utils";

export function DashboardView() {
  const {
    students,
    campaigns,
    activitySeries,
    whatsappConnected,
    setActiveNav,
    setSelectedCampaignId,
    setImportModalOpen,
    setCreateCampaignOpen,
    showToast,
  } = useSaasStore();

  const [range, setRange] = useState<"7d" | "14d" | "30d">("30d");

  const stats = useMemo(() => {
    const validStudents = students.filter((s) => s.status === "Valid").length;
    const totalSent = campaigns.reduce((s, c) => s + c.sentCount, 0);
    const totalDelivered = campaigns.reduce((s, c) => s + c.deliveredCount, 0);
    const totalRead = campaigns.reduce((s, c) => s + c.readCount, 0);
    const totalFailed = campaigns.reduce((s, c) => s + c.failedCount, 0);

    const deliveryRate =
      totalSent > 0 ? ((totalDelivered / totalSent) * 100).toFixed(1) : "0.0";
    const readRate =
      totalDelivered > 0
        ? ((totalRead / totalDelivered) * 100).toFixed(1)
        : "0.0";
    const successRate =
      totalSent > 0
        ? (((totalSent - totalFailed) / totalSent) * 100).toFixed(1)
        : "100.0";

    return {
      validStudents,
      totalSent,
      totalDelivered,
      totalRead,
      totalFailed,
      deliveryRate,
      readRate,
      successRate,
    };
  }, [campaigns, students]);

  const visibleActivity = useMemo(() => {
    if (range === "7d") return activitySeries.slice(-7);
    if (range === "14d") return activitySeries.slice(-14);
    return activitySeries;
  }, [activitySeries, range]);

  return (
    <div className="space-y-6">
      {/* Welcome Banner (Image 2 inspired) */}
      <section className="relative overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-[#effcf4] via-[#f7fdf9] to-[#e4f9ec] p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/90 border border-emerald-200 text-xs font-semibold text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              20,000+ Student Database & Bulk WhatsApp Engine
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              👋 Welcome back, EduPulse WA Sender!
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl">
              Here&apos;s what&apos;s happening with your student phone database
              and WhatsApp campaigns today. Upload Excel/CSV lists, launch bulk
              broadcasts, and track live read receipts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setImportModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#d6e5dc] text-slate-800 hover:bg-emerald-50 text-sm font-semibold shadow-xs transition-colors"
            >
              <UploadCloud className="w-4 h-4 text-emerald-600" />
              Upload CSV / Excel
            </button>
            <button
              type="button"
              onClick={() => setCreateCampaignOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-sm font-semibold shadow-sm shadow-emerald-600/20 transition-colors"
            >
              <Rocket className="w-4 h-4" />
              Launch Campaign
            </button>
          </div>
        </div>
      </section>

      {/* 4 KPI Cards (Image 1 inspired) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div
          onClick={() => setActiveNav("contacts")}
          className="cursor-pointer bg-white rounded-2xl border border-[#e5ece8] p-5 hover:border-emerald-300 hover:shadow-md transition-all"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Students
              </p>
              <p className="text-3xl font-extrabold text-slate-900 mt-2">
                {students.length.toLocaleString()}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-medium text-emerald-700 flex items-center gap-1">
            <span>{stats.validStudents.toLocaleString()} valid WhatsApp numbers</span>
          </p>
        </div>

        <div
          onClick={() => setActiveNav("inbox")}
          className="cursor-pointer bg-white rounded-2xl border border-[#e5ece8] p-5 hover:border-emerald-300 hover:shadow-md transition-all"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Messages Sent
              </p>
              <p className="text-3xl font-extrabold text-slate-900 mt-2">
                {stats.totalSent.toLocaleString()}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <MessageSquare className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-medium text-emerald-700 flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+15.4% from last month</span>
          </p>
        </div>

        <div
          onClick={() => setActiveNav("campaigns")}
          className="cursor-pointer bg-white rounded-2xl border border-[#e5ece8] p-5 hover:border-emerald-300 hover:shadow-md transition-all"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Campaigns Created
              </p>
              <p className="text-3xl font-extrabold text-slate-900 mt-2">
                {campaigns.length}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <Send className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-medium text-slate-500">
            {campaigns.filter((c) => c.status === "Sending").length} sending •{" "}
            {campaigns.filter((c) => c.status === "Scheduled").length} scheduled
          </p>
        </div>

        <div
          onClick={() => setActiveNav("analytics")}
          className="cursor-pointer bg-white rounded-2xl border border-[#e5ece8] p-5 hover:border-emerald-300 hover:shadow-md transition-all"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Delivery Rate
              </p>
              <p className="text-3xl font-extrabold text-slate-900 mt-2">
                {stats.deliveryRate}%
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-medium text-emerald-700">
            {stats.readRate}% student read rate
          </p>
        </div>
      </section>

      {/* Quick Actions Row (Image 1 inspired) */}
      <section className="bg-white rounded-2xl border border-[#e5ece8] p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[15px] font-bold text-slate-900">Quick Actions</h3>
          <span className="text-xs text-slate-500">
            Jump directly to core workflows
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <button
            type="button"
            onClick={() => setActiveNav("inbox")}
            className="text-left p-4 rounded-xl border border-[#e5ece8] hover:border-emerald-400 hover:bg-emerald-50/40 transition-all group"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <MessageSquare className="w-4 h-4" />
            </div>
            <p className="text-sm font-bold text-slate-900">Send Message</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Direct WhatsApp chat with any student
            </p>
          </button>

          <button
            type="button"
            onClick={() => setCreateCampaignOpen(true)}
            className="text-left p-4 rounded-xl border border-[#e5ece8] hover:border-emerald-400 hover:bg-emerald-50/40 transition-all group"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <Send className="w-4 h-4" />
            </div>
            <p className="text-sm font-bold text-slate-900">Create Campaign</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Launch or schedule 20k bulk broadcast
            </p>
          </button>

          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="text-left p-4 rounded-xl border border-[#e5ece8] hover:border-emerald-400 hover:bg-emerald-50/40 transition-all group"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <p className="text-sm font-bold text-slate-900">Import Contacts</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload Excel (.xlsx) or CSV student file
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              downloadAllCampaignsExcel(campaigns);
              showToast("Downloaded campaign analytics report (.xlsx)");
            }}
            className="text-left p-4 rounded-xl border border-[#e5ece8] hover:border-emerald-400 hover:bg-emerald-50/40 transition-all group"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <BarChart3 className="w-4 h-4" />
            </div>
            <p className="text-sm font-bold text-slate-900">Download Reports</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Export Sent, Delivered, Read & Failed
            </p>
          </button>
        </div>
      </section>

      {/* Performance Overview + Message Activity Chart (Image 3 inspired) */}
      <section className="bg-white rounded-2xl border border-[#e5ece8] p-5 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Performance Overview
            </h3>
            <p className="text-xs text-slate-500">
              Real-time WhatsApp campaign delivery & failure health
            </p>
          </div>
          <select
            value={range}
            onChange={(e) => setRange(e.target.value as "7d" | "14d" | "30d")}
            className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-[#f8fbf9] border border-[#dce6e0] rounded-xl focus:outline-none focus:border-emerald-500"
          >
            <option value="30d">Last 30 days</option>
            <option value="14d">Last 14 days</option>
            <option value="7d">Last 7 days</option>
          </select>
        </div>

        {/* 3 Colored Summary Cards (Image 3) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-emerald-200/80 bg-[#f0fbf4] p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-emerald-700">
                {stats.totalSent.toLocaleString()}
              </p>
              <p className="text-xs font-semibold text-emerald-800">
                Messages Sent
              </p>
              <p className="text-[11px] text-emerald-600 mt-0.5">
                ↑ 15% vs last 30 days
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-rose-200/80 bg-[#fff3f3] p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-rose-700">
                {stats.totalFailed.toLocaleString()}
              </p>
              <p className="text-xs font-semibold text-rose-800">
                Failed Messages
              </p>
              <p className="text-[11px] text-rose-600 mt-0.5">
                ↓ 1.8% invalid numbers filtered
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-200/80 bg-[#f2f7ff] p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-blue-700">
                {stats.successRate}%
              </p>
              <p className="text-xs font-semibold text-blue-800">
                Success Rate
              </p>
              <p className="text-[11px] text-blue-600 mt-0.5">
                ↑ {stats.readRate}% student read rate
              </p>
            </div>
          </div>
        </div>

        {/* SVG Line/Area Chart */}
        <MessageActivityChart data={visibleActivity} />
      </section>

      {/* Recent Campaigns & WhatsApp Connection Callout (Image 1 + Image 4) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 bg-white rounded-2xl border border-[#e5ece8] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[15px] font-bold text-slate-900">
                Recent Campaigns
              </h3>
              <p className="text-xs text-slate-500">
                Click any campaign to inspect Delivered, Read & Failed breakdown
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav("campaigns")}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              View all campaigns →
            </button>
          </div>

          <div className="space-y-3">
            {campaigns.slice(0, 4).map((c) => {
              const delPct =
                c.sentCount > 0
                  ? Math.round((c.deliveredCount / c.sentCount) * 100)
                  : 0;
              return (
                <div
                  key={c.id}
                  onClick={() => {
                    setSelectedCampaignId(c.id);
                    setActiveNav("campaigns");
                  }}
                  className="cursor-pointer p-3.5 rounded-xl border border-[#e8efea] hover:border-emerald-300 hover:bg-[#f9fcfa] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-semibold text-slate-500">
                        {c.code}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          c.status === "Completed"
                            ? "bg-emerald-100 text-emerald-700"
                            : c.status === "Sending"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-sky-100 text-sky-700"
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 truncate mt-1">
                      {c.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {c.totalContacts.toLocaleString()} students •{" "}
                      {c.scheduledFor ? `Scheduled: ${c.scheduledFor}` : c.createdAt}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 text-xs">
                    <div className="text-right">
                      <p className="font-bold text-emerald-700">
                        {c.deliveredCount.toLocaleString()}
                      </p>
                      <p className="text-slate-400">Delivered ({delPct}%)</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sky-700">
                        {c.readCount.toLocaleString()}
                      </p>
                      <p className="text-slate-400">Read</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-rose-600">
                        {c.failedCount.toLocaleString()}
                      </p>
                      <p className="text-slate-400">Failed</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Welcome / Connection Status Card (Image 1) */}
        <section className="rounded-2xl border border-emerald-200 bg-[#eaf9f0] p-5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white text-emerald-700 text-xs font-bold border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {whatsappConnected ? "WhatsApp Session Active" : "Setup Required"}
            </div>
            <h3 className="text-lg font-extrabold text-slate-900">
              {whatsappConnected
                ? "Ready for 20,000+ Bulk Messages"
                : "Connect Your WhatsApp Business"}
            </h3>
            <p className="text-xs leading-relaxed text-slate-700">
              {whatsappConnected
                ? "Your official WhatsApp sender is linked with anti-ban throttling enabled. Upload new student spreadsheets or export full campaign reports anytime."
                : "Link your institute WhatsApp number via QR scan or Cloud API token to start sending bulk student notices."}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setActiveNav("connections")}
              className="px-4 py-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-semibold shadow-xs transition-colors"
            >
              {whatsappConnected ? "Manage Connection" : "Connect WhatsApp"}
            </button>
            <button
              type="button"
              onClick={() => {
                downloadAllCampaignsExcel(campaigns);
                showToast("Downloaded full Excel summary");
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-emerald-200 text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export Excel
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
