"use client";

import React, { useEffect, useState } from "react";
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
import {
  fetchAnalyticsOverview,
  getAllCampaignsExcelUrl,
} from "@/lib/api-client";
import type { AnalyticsOverview } from "@/types/saas";

export function DashboardView() {
  const {
    analytics,
    campaigns,
    workspace,
    isInitialLoading,
    setActiveNav,
    setSelectedCampaignId,
    setImportModalOpen,
    setCreateCampaignOpen,
  } = useSaasStore();

  const [range, setRange] = useState<7 | 14 | 30>(30);
  const [rangeAnalytics, setRangeAnalytics] =
    useState<AnalyticsOverview | null>(null);

  useEffect(() => {
    void fetchAnalyticsOverview(range)
      .then((res) => setRangeAnalytics(res))
      .catch(() => setRangeAnalytics(null));
  }, [range, campaigns.length]);

  const data = rangeAnalytics ?? analytics;
  const whatsappConnected = workspace?.whatsappConnected ?? false;

  return (
    <div className="space-y-6">
      {/* Welcome Banner (Image 2 inspired) */}
      <section className="relative overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-[#effcf4] via-[#f7fdf9] to-[#e4f9ec] p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/90 border border-emerald-200 text-xs font-semibold text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Supabase PostgreSQL • Live Production Data
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              👋 Welcome back, {workspace?.instituteName ?? "WhatsBoost"}!
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl">
              Manage your student phone database, upload Excel/CSV files, launch
              WhatsApp bulk campaigns, and track live Sent, Delivered, Read &
              Failed reports.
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
                {isInitialLoading
                  ? "—"
                  : (data?.totalStudents ?? 0).toLocaleString()}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-medium text-emerald-700">
            {(data?.validStudents ?? 0).toLocaleString()} valid WhatsApp numbers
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
                {isInitialLoading
                  ? "—"
                  : (data?.totalSent ?? 0).toLocaleString()}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <MessageSquare className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-medium text-emerald-700 flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>{data?.directMessageCount ?? 0} direct inbox messages</span>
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
                {isInitialLoading ? "—" : (data?.totalCampaigns ?? 0)}
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <Send className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-medium text-slate-500">
            {data?.sendingCampaigns ?? 0} sending •{" "}
            {data?.scheduledCampaigns ?? 0} scheduled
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
                {data?.deliveryRate ?? 0}%
              </p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-medium text-emerald-700">
            {data?.readRate ?? 0}% student read rate
          </p>
        </div>
      </section>

      {/* Quick Actions Row */}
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
              Launch or schedule bulk broadcast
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

          <a
            href={getAllCampaignsExcelUrl()}
            className="text-left p-4 rounded-xl border border-[#e5ece8] hover:border-emerald-400 hover:bg-emerald-50/40 transition-all group block"
          >
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <BarChart3 className="w-4 h-4" />
            </div>
            <p className="text-sm font-bold text-slate-900">Download Reports</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Export Sent, Delivered, Read & Failed
            </p>
          </a>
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
              Aggregated directly from PostgreSQL campaign delivery tables
            </p>
          </div>
          <select
            value={range}
            onChange={(e) => setRange(Number(e.target.value) as 7 | 14 | 30)}
            className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-[#f8fbf9] border border-[#dce6e0] rounded-xl focus:outline-none focus:border-emerald-500"
          >
            <option value={30}>Last 30 days</option>
            <option value={14}>Last 14 days</option>
            <option value={7}>Last 7 days</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-emerald-200/80 bg-[#f0fbf4] p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-emerald-700">
                {(data?.totalSent ?? 0).toLocaleString()}
              </p>
              <p className="text-xs font-semibold text-emerald-800">
                Messages Sent
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-rose-200/80 bg-[#fff3f3] p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-rose-700">
                {(data?.totalFailed ?? 0).toLocaleString()}
              </p>
              <p className="text-xs font-semibold text-rose-800">
                Failed Messages
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-200/80 bg-[#f2f7ff] p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-blue-700">
                {data?.successRate ?? 100}%
              </p>
              <p className="text-xs font-semibold text-blue-800">
                Success Rate
              </p>
            </div>
          </div>
        </div>

        <MessageActivityChart data={data?.activitySeries ?? []} />
      </section>

      {/* Recent Campaigns & Connection Card */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 bg-white rounded-2xl border border-[#e5ece8] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[15px] font-bold text-slate-900">
                Recent Campaigns
              </h3>
              <p className="text-xs text-slate-500">
                Real broadcast campaigns stored in Supabase PostgreSQL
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

          {campaigns.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#dce6e0] bg-[#fafdfb] p-8 text-center space-y-3">
              <p className="text-sm font-bold text-slate-800">
                No campaigns created yet
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Upload your student Excel/CSV phone numbers first, then click
                &ldquo;Launch Campaign&rdquo; to send your first bulk WhatsApp
                broadcast.
              </p>
              <div className="flex justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setImportModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl border border-[#dce6e0] bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Upload Students
                </button>
                <button
                  type="button"
                  onClick={() => setCreateCampaignOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#16a34a] text-white text-xs font-semibold hover:bg-[#15803d]"
                >
                  Create Campaign
                </button>
              </div>
            </div>
          ) : (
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
                            c.status === "COMPLETED"
                              ? "bg-emerald-100 text-emerald-700"
                              : c.status === "SENDING"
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
                        {new Date(c.createdAt).toLocaleString()}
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
          )}
        </section>

        <section className="rounded-2xl border border-emerald-200 bg-[#eaf9f0] p-5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white text-emerald-700 text-xs font-bold border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {whatsappConnected
                ? "WhatsApp Cloud API Active"
                : "Sandbox Mode Active"}
            </div>
            <h3 className="text-lg font-extrabold text-slate-900">
              {whatsappConnected
                ? "Connected for Live Bulk Sending"
                : "Configure WhatsApp API Credentials"}
            </h3>
            <p className="text-xs leading-relaxed text-slate-700">
              {whatsappConnected
                ? "All bulk campaigns and direct inbox replies route through your connected WhatsApp Business sender."
                : "Add your Meta WhatsApp Cloud API token & Phone Number ID in Connections to switch from sandbox testing to live delivery."}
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
            <a
              href={getAllCampaignsExcelUrl()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-emerald-200 text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export Excel
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
