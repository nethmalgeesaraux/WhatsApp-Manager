"use client";

import React, { useEffect, useMemo, useState } from "react";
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
import { fetchCampaignDetail, getCampaignReportUrl } from "@/lib/api-client";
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
    dispatchCampaignStep,
    showToast,
  } = useSaasStore();

  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [recipientFilter, setRecipientFilter] = useState<
    "All" | MessageDeliveryStatus
  >("All");
  const [recipientSearch, setRecipientSearch] = useState("");
  const [detail, setDetail] = useState<Campaign | null>(null);
  const [dispatching, setDispatching] = useState(false);
  const [showPhoneModal, setShowPhoneModal] = useState(false);

  useEffect(() => {
    if (!selectedCampaignId) return;
    let cancelled = false;
    void fetchCampaignDetail(
      selectedCampaignId,
      recipientSearch,
      recipientFilter,
    )
      .then((res) => {
        if (!cancelled) setDetail(res);
      })
      .catch((err) => {
        if (!cancelled) {
          showToast(
            err instanceof Error ? err.message : "Failed to load campaign",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    selectedCampaignId,
    recipientSearch,
    recipientFilter,
    campaigns,
    showToast,
  ]);

  const activeDetail =
    selectedCampaignId && detail?.id === selectedCampaignId ? detail : null;
  const loadingDetail = Boolean(
    selectedCampaignId && detail?.id !== selectedCampaignId,
  );

  const visibleCampaigns = useMemo(() => {
    if (statusFilter === "All") return campaigns;
    return campaigns.filter((c) => c.status === statusFilter);
  }, [campaigns, statusFilter]);

  if (selectedCampaignId && activeDetail) {
    const pct = (part: number, whole: number) =>
      whole > 0 ? ((part / whole) * 100).toFixed(1) : "0.0";

    const handleAdvance = async () => {
      setDispatching(true);
      try {
        await dispatchCampaignStep(activeDetail.id);
        const updated = await fetchCampaignDetail(
          activeDetail.id,
          recipientSearch,
          recipientFilter,
        );
        setDetail(updated);
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Dispatch failed",
        );
      } finally {
        setDispatching(false);
      }
    };

    return (
      <div className="space-y-6">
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
                  {activeDetail.name}
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    activeDetail.status === "COMPLETED"
                      ? "bg-emerald-100 text-emerald-700"
                      : activeDetail.status === "SENDING"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-sky-100 text-sky-700"
                  }`}
                >
                  {activeDetail.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Campaign ID: {activeDetail.code} •{" "}
                {activeDetail.completedAt
                  ? `Completed on ${new Date(activeDetail.completedAt).toLocaleString()}`
                  : activeDetail.scheduledFor
                    ? `Scheduled for ${new Date(activeDetail.scheduledFor).toLocaleString()}`
                    : `Started ${new Date(activeDetail.createdAt).toLocaleString()}`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {activeDetail.status !== "COMPLETED" && (
                <button
                  type="button"
                  disabled={dispatching}
                  onClick={() => void handleAdvance()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 disabled:opacity-50 text-amber-800 text-xs font-semibold transition-colors"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${dispatching ? "animate-spin" : ""}`}
                  />
                  {dispatching ? "Dispatching..." : "Dispatch Next Batch"}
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

              <a
                href={getCampaignReportUrl(activeDetail.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#dce6e0] bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                Download report
              </a>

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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
            <div className="rounded-2xl border border-[#e5ece8] bg-[#fcfefd] p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
                  <Users className="w-4 h-4 text-slate-600" />
                  Audience
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeDetail.audienceTags.map((tag) => (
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
                    {activeDetail.totalContacts.toLocaleString()}
                  </p>
                </div>
                <Users className="w-6 h-6 text-slate-400" />
              </div>
            </div>

            <div className="rounded-2xl border border-[#e5ece8] bg-[#fcfefd] p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] flex items-center justify-center font-bold">
                    ✓
                  </span>
                  Template preview
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-semibold">
                  {activeDetail.templateName}
                </span>
              </div>

              <div className="rounded-2xl bg-[#eaf6ec] border border-emerald-200/70 p-4 space-y-2.5">
                {activeDetail.headerImageLabel && (
                  <div className="px-3 py-1.5 rounded-lg bg-emerald-700/10 text-emerald-900 text-[11px] font-semibold">
                    📎 Media Header: {activeDetail.headerImageLabel}
                  </div>
                )}
                <p className="text-xs sm:text-[13px] text-slate-800 whitespace-pre-line leading-relaxed">
                  {resolveTemplateVariables(activeDetail.messageBody)}
                </p>
                <div className="flex items-center justify-end gap-1 text-[10px] text-slate-500">
                  <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                </div>
              </div>

              {activeDetail.ctaLabel && (
                <div className="mt-2.5 w-full py-2 rounded-xl bg-white border border-[#dce6e0] text-center text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
                  {activeDetail.ctaLabel}
                </div>
              )}
            </div>
          </div>

          {showPhoneModal && (
            <div className="pt-2 flex justify-center">
              <WhatsAppPhonePreview
                messageBody={activeDetail.messageBody}
                headerImageLabel={activeDetail.headerImageLabel ?? undefined}
                ctaLabel={activeDetail.ctaLabel ?? undefined}
              />
            </div>
          )}

          <div className="rounded-2xl border border-[#e5ece8] bg-white p-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Sent</p>
                <p className="text-2xl font-extrabold text-slate-900">
                  {activeDetail.sentCount.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500">
                  {pct(activeDetail.sentCount, activeDetail.totalContacts)}%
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
                  {activeDetail.deliveredCount.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500">
                  {pct(activeDetail.deliveredCount, activeDetail.sentCount)}%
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
                  {activeDetail.readCount.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500">
                  {pct(activeDetail.readCount, activeDetail.deliveredCount)}%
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
                  {activeDetail.repliedCount.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500">
                  {pct(activeDetail.repliedCount, activeDetail.deliveredCount)}%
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
                  {activeDetail.failedCount.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500">
                  {pct(activeDetail.failedCount, activeDetail.sentCount)}%
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5ece8] overflow-hidden">
          <div className="p-4 sm:px-5 border-b border-[#eef2ef] flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-slate-900">
              Recipient Delivery Status Log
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
              {(
                ["All", "QUEUED", "SENT", "DELIVERED", "READ", "FAILED"] as const
              ).map((st) => (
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
              ))}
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
                {loadingDetail ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-8 text-center text-slate-500"
                    >
                      Loading recipient statuses...
                    </td>
                  </tr>
                ) : (activeDetail.recipients ?? []).length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-8 text-center text-slate-500"
                    >
                      No recipient records match this filter.
                    </td>
                  </tr>
                ) : (
                  (activeDetail.recipients ?? []).map((r) => (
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
                            r.status === "READ"
                              ? "bg-sky-100 text-sky-700"
                              : r.status === "DELIVERED"
                                ? "bg-emerald-100 text-emerald-700"
                                : r.status === "SENT" || r.status === "QUEUED"
                                  ? "bg-slate-100 text-slate-700"
                                  : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {r.status === "READ" || r.status === "DELIVERED" ? (
                            <CheckCheck className="w-3 h-3" />
                          ) : r.status === "FAILED" ? (
                            <AlertCircle className="w-3 h-3" />
                          ) : (
                            <Check className="w-3 h-3" />
                          )}
                          {r.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(r.updatedAt).toLocaleString()}
                      </td>
                      <td className="px-5 py-3 text-rose-600">
                        {r.errorReason ?? "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#e5ece8] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {["All", "COMPLETED", "SENDING", "SCHEDULED"].map((st) => (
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

      {visibleCampaigns.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#e5ece8] p-12 text-center space-y-3">
          <p className="text-base font-bold text-slate-900">
            No campaigns found
          </p>
          <p className="text-xs text-slate-500">
            Create a campaign to send bulk WhatsApp messages to your uploaded
            students.
          </p>
          <button
            type="button"
            onClick={() => setCreateCampaignOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#16a34a] text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Create New Campaign
          </button>
        </div>
      ) : (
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

                  <h3 className="text-base font-bold text-slate-900 mt-2">
                    {c.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {c.scheduledFor
                      ? `Scheduled: ${new Date(c.scheduledFor).toLocaleString()}`
                      : new Date(c.createdAt).toLocaleString()}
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
                    <a
                      href={getCampaignReportUrl(c.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#dce6e0] hover:bg-slate-50 text-xs font-semibold text-slate-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Report
                    </a>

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
      )}
    </div>
  );
}
