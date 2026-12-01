"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCheck,
  Download,
  ExternalLink,
  Eye,
  Plus,
  RefreshCw,
  Reply,
  Search,
  Send,
  Smartphone,
  Users,
} from "lucide-react";
import { useSaasStore } from "@/context/saas-store";
import { downloadCampaignReportCsv } from "@/lib/export-utils";
import {
  resolveTemplateVariables,
  WhatsAppPhonePreview,
} from "@/components/WhatsAppPhonePreview";
import type { Campaign, MessageDeliveryStatus } from "@/types/saas";

export function CampaignsView() {
  const {
    campaigns,
    selectedCampaignId,
    setSelectedCampaignId,
    setCreateCampaignOpen,
    simulateCampaignTick,
    showToast,
  } = useSaasStore();

  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [recipientFilter, setRecipientFilter] = useState<
    "All" | MessageDeliveryStatus
  >("All");
  const [recipientSearch, setRecipientSearch] = useState("");
  const [showPhoneModal, setShowPhoneModal] = useState(false);

  const selectedCampaign: Campaign | undefined = useMemo(
    () => campaigns.find((c) => c.id === selectedCampaignId),
    [campaigns, selectedCampaignId],
  );

  const visibleCampaigns = useMemo(() => {
    if (statusFilter === "All") return campaigns;
    return campaigns.filter((c) => c.status === statusFilter);
  }, [campaigns, statusFilter]);

  const filteredRecipients = useMemo(() => {
    if (!selectedCampaign) return [];
    const q = recipientSearch.trim().toLowerCase();
    return selectedCampaign.recipients.filter((r) => {
      if (recipientFilter !== "All" && r.status !== recipientFilter)
        return false;
      if (!q) return true;
      return (
        r.studentName.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.studentCode.toLowerCase().includes(q)
      );
    });
  }, [selectedCampaign, recipientFilter, recipientSearch]);

  // Campaign Detail View (Image 4 WADesk layout)
  if (selectedCampaign) {
    const pct = (part: number, whole: number) =>
      whole > 0 ? ((part / whole) * 100).toFixed(1) : "0.0";

    return (
      <div className="space-y-6">
        {/* Back link + Title + Action Buttons (Image 4) */}
        <div className="bg-white rounded-2xl border border-[#e5ece8] p-5 sm:p-6 space-y-4">
          <button
            type="button"
            onClick={() => setSelectedCampaignId(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to campaigns
          </button>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {selectedCampaign.name}
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    selectedCampaign.status === "Completed"
                      ? "bg-emerald-100 text-emerald-700"
                      : selectedCampaign.status === "Sending"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-sky-100 text-sky-700"
                  }`}
                >
                  {selectedCampaign.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Campaign ID: {selectedCampaign.code} •{" "}
                {selectedCampaign.completedAt
                  ? `Completed on ${selectedCampaign.completedAt}`
                  : selectedCampaign.scheduledFor
                    ? `Scheduled for ${selectedCampaign.scheduledFor}`
                    : `Started ${selectedCampaign.createdAt}`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {selectedCampaign.status !== "Completed" && (
                <button
                  type="button"
                  onClick={() => simulateCampaignTick(selectedCampaign.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Simulate Live Delivery
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowPhoneModal((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#dce6e0] bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
              >
                <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
                {showPhoneModal ? "Hide Phone Mockup" : "Phone Preview"}
              </button>

              <button
                type="button"
                onClick={() => {
                  downloadCampaignReportCsv(selectedCampaign);
                  showToast(`Downloaded ${selectedCampaign.code} report`);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#dce6e0] bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                Download report
              </button>

              <button
                type="button"
                onClick={() => setCreateCampaignOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-semibold shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Create new campaign
              </button>
            </div>
          </div>

          {/* 2-Column Audience + Template Preview (Image 4) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
            {/* Audience Card */}
            <div className="rounded-2xl border border-[#e5ece8] bg-[#fcfefd] p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
                  <Users className="w-4 h-4 text-slate-600" />
                  Audience
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedCampaign.audienceTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-lg bg-[#eaf7ee] text-emerald-800 text-xs font-semibold border border-emerald-200/70"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex items-end justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Total contacts
                  </p>
                  <p className="text-3xl font-extrabold text-emerald-700 mt-1">
                    {selectedCampaign.totalContacts.toLocaleString()}
                  </p>
                </div>
                <Users className="w-6 h-6 text-slate-400" />
              </div>
            </div>

            {/* Template Preview Card (Image 4) */}
            <div className="rounded-2xl border border-[#e5ece8] bg-[#fcfefd] p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] flex items-center justify-center font-bold">
                    ✓
                  </span>
                  Template preview
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-semibold">
                  Approved
                </span>
              </div>

              <div className="rounded-2xl bg-[#eaf6ec] border border-emerald-200/70 p-4 space-y-2.5">
                {selectedCampaign.headerImageLabel && (
                  <div className="px-3 py-1.5 rounded-lg bg-emerald-700/10 text-emerald-900 text-[11px] font-semibold">
                    📎 Media Header: {selectedCampaign.headerImageLabel}
                  </div>
                )}
                <p className="text-xs sm:text-[13px] text-slate-800 whitespace-pre-line leading-relaxed">
                  {resolveTemplateVariables(selectedCampaign.messageBody)}
                </p>
                <div className="flex items-center justify-end gap-1 text-[10px] text-slate-500">
                  <span>11:20 AM</span>
                  <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                </div>
              </div>

              {selectedCampaign.ctaLabel && (
                <div className="mt-2.5 w-full py-2 rounded-xl bg-white border border-[#dce6e0] text-center text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
                  {selectedCampaign.ctaLabel}
                </div>
              )}
            </div>
          </div>

          {showPhoneModal && (
            <div className="pt-2 flex justify-center">
              <WhatsAppPhonePreview
                messageBody={selectedCampaign.messageBody}
                headerImageLabel={selectedCampaign.headerImageLabel}
                ctaLabel={selectedCampaign.ctaLabel}
              />
            </div>
          )}

          {/* Bottom Metrics Strip (Image 4: Sent, Delivered, Read, Replied, Failed) */}
          <div className="rounded-2xl border border-[#e5ece8] bg-white p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Sent</p>
                <p className="text-2xl font-extrabold text-slate-900">
                  {selectedCampaign.sentCount.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500">
                  {pct(
                    selectedCampaign.sentCount,
                    selectedCampaign.totalContacts,
                  )}
                  %
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Delivered</p>
                <p className="text-2xl font-extrabold text-emerald-700">
                  {selectedCampaign.deliveredCount.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500">
                  {pct(
                    selectedCampaign.deliveredCount,
                    selectedCampaign.sentCount,
                  )}
                  %
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                <Eye className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Read</p>
                <p className="text-2xl font-extrabold text-sky-700">
                  {selectedCampaign.readCount.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500">
                  {pct(
                    selectedCampaign.readCount,
                    selectedCampaign.deliveredCount,
                  )}
                  %
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                <Reply className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Replied</p>
                <p className="text-2xl font-extrabold text-indigo-700">
                  {selectedCampaign.repliedCount.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500">
                  {pct(
                    selectedCampaign.repliedCount,
                    selectedCampaign.deliveredCount,
                  )}
                  %
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Failed</p>
                <p className="text-2xl font-extrabold text-rose-600">
                  {selectedCampaign.failedCount.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500">
                  {pct(
                    selectedCampaign.failedCount,
                    selectedCampaign.sentCount,
                  )}
                  %
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Recipient Delivery Status Table */}
        <div className="bg-white rounded-2xl border border-[#e5ece8] overflow-hidden">
          <div className="p-4 sm:px-5 border-b border-[#eef2ef] flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-slate-900">
              Recipient Delivery Status Log (Sampled Preview)
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={recipientSearch}
                  onChange={(e) => setRecipientSearch(e.target.value)}
                  placeholder="Search student or phone..."
                  className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#dce6e0] bg-[#f8fbf9] focus:outline-none focus:border-emerald-500"
                />
              </div>
              {(["All", "Sent", "Delivered", "Read", "Failed"] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setRecipientFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      recipientFilter === st
                        ? "bg-[#16a34a] text-white border-[#16a34a]"
                        : "bg-white text-slate-600 border-[#dce6e0] hover:bg-slate-50"
                    }`}
                  >
                    {st}
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f7faf8] text-slate-500 uppercase tracking-wider border-b border-[#e5ece8]">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Batch</th>
                  <th className="px-4 py-3">Delivery Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-5 py-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2ef]">
                {filteredRecipients.map((r) => (
                  <tr key={r.id} className="hover:bg-[#f9fcfa]">
                    <td className="px-5 py-3 font-semibold text-slate-900">
                      {r.studentName}{" "}
                      <span className="font-mono text-slate-400 font-normal">
                        ({r.studentCode})
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700">
                      {r.phone}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{r.batch}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold ${
                          r.status === "Read"
                            ? "bg-sky-100 text-sky-700"
                            : r.status === "Delivered"
                              ? "bg-emerald-100 text-emerald-700"
                              : r.status === "Sent"
                                ? "bg-slate-100 text-slate-700"
                                : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {r.status === "Read" || r.status === "Delivered" ? (
                          <CheckCheck className="w-3 h-3" />
                        ) : r.status === "Sent" ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <AlertCircle className="w-3 h-3" />
                        )}
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{r.updatedAt}</td>
                    <td className="px-5 py-3 text-rose-600">
                      {r.errorReason ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Campaign List View
  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#e5ece8] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {["All", "Completed", "Sending", "Scheduled"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                statusFilter === st
                  ? "bg-[#16a34a] text-white border-[#16a34a]"
                  : "bg-white text-slate-600 border-[#dce6e0] hover:bg-slate-50"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setCreateCampaignOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-semibold shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Create New Campaign
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleCampaigns.map((c) => {
          const progress =
            c.totalContacts > 0
              ? Math.round((c.sentCount / c.totalContacts) * 100)
              : 0;
          return (
            <div
              key={c.id}
              className="bg-white rounded-2xl border border-[#e5ece8] p-5 hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-slate-500">
                    {c.code}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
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

                <h3 className="text-base font-bold text-slate-900 mt-2">
                  {c.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {c.scheduledFor
                    ? `Scheduled: ${c.scheduledFor}`
                    : c.createdAt}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.audienceTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-md bg-[#eef8f1] text-emerald-800 text-[11px] font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-600">
                      Sent {c.sentCount.toLocaleString()} /{" "}
                      {c.totalContacts.toLocaleString()}
                    </span>
                    <span className="text-emerald-700">{progress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-[#16a34a] rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center bg-[#f8fbf9] rounded-xl p-2.5 border border-[#e8efea] text-xs">
                  <div>
                    <p className="font-bold text-slate-800">
                      {c.sentCount.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-slate-500">Sent</p>
                  </div>
                  <div>
                    <p className="font-bold text-emerald-700">
                      {c.deliveredCount.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-slate-500">Delivered</p>
                  </div>
                  <div>
                    <p className="font-bold text-sky-700">
                      {c.readCount.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-slate-500">Read</p>
                  </div>
                  <div>
                    <p className="font-bold text-rose-600">
                      {c.failedCount.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-slate-500">Failed</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      downloadCampaignReportCsv(c);
                      showToast(`Downloaded ${c.code} CSV report`);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#dce6e0] hover:bg-slate-50 text-xs font-semibold text-slate-700"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Report
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedCampaignId(c.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-[#16a34a] text-emerald-700 hover:text-white text-xs font-semibold border border-emerald-200 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Campaign Analytics
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
