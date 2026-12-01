"use client";

import React, { useMemo } from "react";
import {
  AlertCircle,
  CheckCheck,
  Download,
  FileSpreadsheet,
  Send,
  TrendingUp,
} from "lucide-react";
import { useSaasStore } from "@/context/saas-store";
import { MessageActivityChart } from "@/components/MessageActivityChart";
import {
  downloadAllCampaignsExcel,
  downloadCampaignReportCsv,
  downloadStudentsCsv,
} from "@/lib/export-utils";

export function AnalyticsReportsView() {
  const {
    campaigns,
    students,
    activitySeries,
    setSelectedCampaignId,
    setActiveNav,
    showToast,
  } = useSaasStore();

  const totals = useMemo(() => {
    const sent = campaigns.reduce((s, c) => s + c.sentCount, 0);
    const delivered = campaigns.reduce((s, c) => s + c.deliveredCount, 0);
    const read = campaigns.reduce((s, c) => s + c.readCount, 0);
    const replied = campaigns.reduce((s, c) => s + c.repliedCount, 0);
    const failed = campaigns.reduce((s, c) => s + c.failedCount, 0);
    return { sent, delivered, read, replied, failed };
  }, [campaigns]);

  const invalidStudents = useMemo(
    () => students.filter((s) => s.status === "Invalid"),
    [students],
  );

  return (
    <div className="space-y-6">
      {/* Header Export Actions */}
      <div className="bg-white rounded-2xl border border-[#e5ece8] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Campaign History & Downloadable Reports
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Download complete Sent, Delivered, Read & Failed delivery reports as
            Excel (.xlsx) or CSV
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              downloadStudentsCsv(
                invalidStudents,
                "invalid-student-numbers.csv",
              );
              showToast(
                `Exported ${invalidStudents.length} invalid numbers for cleanup`,
              );
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100 text-xs font-semibold transition-colors"
          >
            <AlertCircle className="w-3.5 h-3.5" />
            Export Invalid Numbers ({invalidStudents.length})
          </button>

          <button
            type="button"
            onClick={() => {
              downloadAllCampaignsExcel(campaigns);
              showToast("Downloaded all campaigns summary (.xlsx)");
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Download All Reports (.xlsx)
          </button>
        </div>
      </div>

      {/* Funnel KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-2xl border border-[#e5ece8] p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Total Sent</span>
            <Send className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">
            {totals.sent.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5ece8] p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Delivered</span>
            <CheckCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-700 mt-2">
            {totals.delivered.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5ece8] p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Read</span>
            <CheckCheck className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-2xl font-extrabold text-sky-700 mt-2">
            {totals.read.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5ece8] p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Replied</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold text-indigo-700 mt-2">
            {totals.replied.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5ece8] p-4 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Failed</span>
            <AlertCircle className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-extrabold text-rose-600 mt-2">
            {totals.failed.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Activity Chart */}
      <div className="bg-white rounded-2xl border border-[#e5ece8] p-5 sm:p-6">
        <MessageActivityChart data={activitySeries} />
      </div>

      {/* Campaign History Table with Individual CSV Downloads */}
      <div className="bg-white rounded-2xl border border-[#e5ece8] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#eef2ef] flex items-center justify-between">
          <h3 className="text-[15px] font-bold text-slate-900">
            Campaign History Ledger
          </h3>
          <span className="text-xs text-slate-500">
            {campaigns.length} campaigns recorded
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f7faf8] text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-[#e5ece8]">
              <tr>
                <th className="px-5 py-3">Campaign</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Audience</th>
                <th className="px-4 py-3 text-right">Sent</th>
                <th className="px-4 py-3 text-right">Delivered</th>
                <th className="px-4 py-3 text-right">Read</th>
                <th className="px-4 py-3 text-right">Failed</th>
                <th className="px-5 py-3 text-right">Report</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2ef]">
              {campaigns.map((c) => {
                const delPct =
                  c.sentCount > 0
                    ? ((c.deliveredCount / c.sentCount) * 100).toFixed(1)
                    : "0.0";
                const readPct =
                  c.deliveredCount > 0
                    ? ((c.readCount / c.deliveredCount) * 100).toFixed(1)
                    : "0.0";
                return (
                  <tr key={c.id} className="hover:bg-[#f9fcfa]">
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCampaignId(c.id);
                          setActiveNav("campaigns");
                        }}
                        className="text-left group"
                      >
                        <p className="font-bold text-slate-900 group-hover:text-emerald-700">
                          {c.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {c.code} • {c.createdAt}
                        </p>
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          c.status === "Completed"
                            ? "bg-emerald-100 text-emerald-700"
                            : c.status === "Sending"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-sky-100 text-sky-700"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-slate-700">
                      {c.totalContacts.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                      {c.sentCount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span className="font-bold text-emerald-700">
                        {c.deliveredCount.toLocaleString()}
                      </span>
                      <span className="block text-[11px] text-slate-400">
                        {delPct}%
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span className="font-bold text-sky-700">
                        {c.readCount.toLocaleString()}
                      </span>
                      <span className="block text-[11px] text-slate-400">
                        {readPct}%
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-rose-600">
                      {c.failedCount.toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          downloadCampaignReportCsv(c);
                          showToast(`Downloaded ${c.code} CSV report`);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#dce6e0] hover:border-emerald-400 hover:bg-emerald-50 text-xs font-semibold text-slate-700 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        CSV
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
