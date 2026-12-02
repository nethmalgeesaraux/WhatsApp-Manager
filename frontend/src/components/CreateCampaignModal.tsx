"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Rocket,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useSaasStore } from "@/context/saas-store";
import { WhatsAppPhonePreview } from "@/components/WhatsAppPhonePreview";
import { fetchStudents } from "@/lib/api-client";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export function CreateCampaignModal() {
  const {
    setCreateCampaignOpen,
    campaignPrefillTemplate,
    setCampaignPrefillTemplate,
    campaignPrefillStudents,
    setCampaignPrefillStudents,
    analytics,
    templates,
    createCampaign,
    showToast,
  } = useSaasStore();

  const [name, setName] = useState(() =>
    campaignPrefillTemplate
      ? `${campaignPrefillTemplate.name} Broadcast`
      : "Class Reminder Broadcast",
  );
  const [audienceMode, setAudienceMode] = useState<"all" | "batches" | "custom">(
    () =>
      campaignPrefillStudents && campaignPrefillStudents.length > 0
        ? "custom"
        : "all",
  );
  const [batchOptions, setBatchOptions] = useState<
    Array<{ name: string; count: number }>
  >([]);
  const [selectedBatches, setSelectedBatches] = useState<string[]>([]);
  const [sampleName, setSampleName] = useState("Student");
  const [sampleStudentId, setSampleStudentId] = useState("STU-00001");
  const [sampleBatch, setSampleBatch] = useState("2026 A/L Physics");

  const [templateName, setTemplateName] = useState(
    () => campaignPrefillTemplate?.name ?? templates[0]?.name ?? "",
  );
  const [messageBody, setMessageBody] = useState(
    () =>
      campaignPrefillTemplate?.body ??
      templates[0]?.body ??
      "Hi {{name}} 👋\n\nReminder for your *{{batch}}* class tomorrow at 8:00 AM.\nStudent ID: {{studentId}}",
  );
  const [headerImageLabel, setHeaderImageLabel] = useState(
    () =>
      campaignPrefillTemplate?.headerImageLabel ??
      templates[0]?.headerImageLabel ??
      "",
  );
  const [ctaLabel, setCtaLabel] = useState(
    () =>
      campaignPrefillTemplate?.ctaLabel ?? templates[0]?.ctaLabel ?? "",
  );

  const [sendMode, setSendMode] = useState<"now" | "schedule">("now");
  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth());
  const [selectedDay, setSelectedDay] = useState(() => new Date().getDate());
  const [scheduleTime, setScheduleTime] = useState("08:30");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void fetchStudents({ page: 1, pageSize: 1, status: "VALID" })
      .then((res) => {
        setBatchOptions(res.batches);
        if (res.batches.length > 0) {
          setSelectedBatches((prev) =>
            prev.length === 0 ? [res.batches[0].name] : prev,
          );
        }
        const first = campaignPrefillStudents?.[0] ?? res.items[0];
        if (first) {
          setSampleName(first.name);
          setSampleStudentId(first.studentCode);
          setSampleBatch(first.batch);
        }
      })
      .catch(() => {
        // handled by store error banner
      });
  }, [campaignPrefillStudents]);

  const recipientEstimate = useMemo(() => {
    if (audienceMode === "custom" && campaignPrefillStudents) {
      return campaignPrefillStudents.length;
    }
    if (audienceMode === "all") {
      return analytics?.validStudents ?? 0;
    }
    return batchOptions
      .filter((b) => selectedBatches.includes(b.name))
      .reduce((sum, b) => sum + b.count, 0);
  }, [
    audienceMode,
    campaignPrefillStudents,
    analytics,
    batchOptions,
    selectedBatches,
  ]);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [calYear, calMonth]);

  const handleClose = () => {
    setCreateCampaignOpen(false);
    setCampaignPrefillTemplate(null);
    setCampaignPrefillStudents(null);
  };

  const toggleBatch = (batch: string) => {
    setSelectedBatches((prev) =>
      prev.includes(batch) ? prev.filter((b) => b !== batch) : [...prev, batch],
    );
  };

  const insertVariable = (token: string) => {
    setMessageBody(
      (prev) =>
        `${prev}${prev.endsWith(" ") || prev.endsWith("\n") ? "" : " "}${token}`,
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !messageBody.trim()) return;

    const audienceTags =
      audienceMode === "all"
        ? ["All Valid Students"]
        : audienceMode === "custom"
          ? [`Custom Selection (${campaignPrefillStudents?.length ?? 0})`]
          : selectedBatches;

    let scheduledFor: string | undefined;
    if (sendMode === "schedule") {
      const [hh, mm] = scheduleTime.split(":").map(Number);
      const dt = new Date(calYear, calMonth, selectedDay, hh || 8, mm || 30);
      scheduledFor = dt.toISOString();
    }

    setSubmitting(true);
    try {
      await createCampaign({
        name: name.trim(),
        audienceMode,
        batches: audienceMode === "batches" ? selectedBatches : undefined,
        studentIds:
          audienceMode === "custom"
            ? campaignPrefillStudents?.map((s) => s.id)
            : undefined,
        audienceTags,
        templateName,
        messageBody,
        headerImageLabel: headerImageLabel.trim() || undefined,
        ctaLabel: ctaLabel.trim() || undefined,
        scheduledFor,
      });
      handleClose();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to create campaign",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="bg-[#f8fbf9] rounded-3xl border border-[#dfe9e3] shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        <div className="bg-white px-6 py-4 border-b border-[#e5ece8] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Create Bulk WhatsApp Campaign
            </h2>
            <p className="text-xs text-slate-500">
              Persists campaign & recipient queue directly into Supabase
              PostgreSQL
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white rounded-2xl border border-[#e5ece8] p-4 space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                1. Campaign Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. 2026 A/L Physics Seminar Reminder"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e0] text-sm font-semibold focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="bg-white rounded-2xl border border-[#e5ece8] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  2. Target Student Audience
                </label>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                  <Users className="w-3.5 h-3.5" />
                  {recipientEstimate.toLocaleString()} Recipients
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setAudienceMode("all")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    audienceMode === "all"
                      ? "bg-[#16a34a] text-white border-[#16a34a]"
                      : "bg-white text-slate-700 border-[#dce6e0] hover:bg-slate-50"
                  }`}
                >
                  All Valid Students ({(analytics?.validStudents ?? 0).toLocaleString()})
                </button>
                <button
                  type="button"
                  onClick={() => setAudienceMode("batches")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    audienceMode === "batches"
                      ? "bg-[#16a34a] text-white border-[#16a34a]"
                      : "bg-white text-slate-700 border-[#dce6e0] hover:bg-slate-50"
                  }`}
                >
                  Filter by Batch ({batchOptions.length})
                </button>
                {campaignPrefillStudents && campaignPrefillStudents.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setAudienceMode("custom")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      audienceMode === "custom"
                        ? "bg-[#16a34a] text-white border-[#16a34a]"
                        : "bg-white text-slate-700 border-[#dce6e0]"
                    }`}
                  >
                    Custom Selection ({campaignPrefillStudents.length.toLocaleString()})
                  </button>
                )}
              </div>

              {audienceMode === "batches" && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {batchOptions.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No batches in database yet. Upload students first.
                    </p>
                  ) : (
                    batchOptions.map((b) => {
                      const active = selectedBatches.includes(b.name);
                      return (
                        <button
                          key={b.name}
                          type="button"
                          onClick={() => toggleBatch(b.name)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                            active
                              ? "bg-emerald-50 border-emerald-400 text-emerald-800"
                              : "bg-[#fafdfb] border-[#e2eae5] text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {active ? "✓ " : "+ "}
                          {b.name} ({b.count})
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-[#e5ece8] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  3. WhatsApp Message Composer
                </label>
                {templates.length > 0 && (
                  <select
                    value={templateName}
                    onChange={(e) => {
                      const tpl = templates.find(
                        (t) => t.name === e.target.value,
                      );
                      setTemplateName(e.target.value);
                      if (tpl) {
                        setMessageBody(tpl.body);
                        setHeaderImageLabel(tpl.headerImageLabel ?? "");
                        setCtaLabel(tpl.ctaLabel ?? "");
                      }
                    }}
                    className="px-2.5 py-1 rounded-lg border border-[#dce6e0] text-xs font-semibold text-slate-700 bg-[#fafdfb]"
                  >
                    {templates.map((t) => (
                      <option key={t.id} value={t.name}>
                        Template: {t.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500 mr-1">
                  Insert variable:
                </span>
                {["{{name}}", "{{studentId}}", "{{batch}}"].map((tok) => (
                  <button
                    key={tok}
                    type="button"
                    onClick={() => insertVariable(tok)}
                    className="px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-mono font-semibold"
                  >
                    + {tok}
                  </button>
                ))}
              </div>

              <textarea
                required
                rows={5}
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                className="w-full p-3 rounded-xl border border-[#dce6e0] text-sm leading-relaxed focus:outline-none focus:border-emerald-500"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Optional Media Header Banner
                  </label>
                  <input
                    value={headerImageLabel}
                    onChange={(e) => setHeaderImageLabel(e.target.value)}
                    placeholder="e.g. Physics Seminar Banner.png"
                    className="w-full px-3 py-2 rounded-xl border border-[#dce6e0] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Optional CTA Button Label
                  </label>
                  <input
                    value={ctaLabel}
                    onChange={(e) => setCtaLabel(e.target.value)}
                    placeholder="e.g. Join Revision Portal"
                    className="w-full px-3 py-2 rounded-xl border border-[#dce6e0] text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#e5ece8] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  4. Campaign Scheduling
                </label>
                <div className="flex rounded-xl bg-[#f4f8f5] p-1 border border-[#e2eae5] text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setSendMode("now")}
                    className={`px-3 py-1 rounded-lg transition-colors ${
                      sendMode === "now"
                        ? "bg-white text-emerald-700 shadow-xs"
                        : "text-slate-600"
                    }`}
                  >
                    Send Immediately
                  </button>
                  <button
                    type="button"
                    onClick={() => setSendMode("schedule")}
                    className={`px-3 py-1 rounded-lg transition-colors ${
                      sendMode === "schedule"
                        ? "bg-white text-emerald-700 shadow-xs"
                        : "text-slate-600"
                    }`}
                  >
                    Schedule Date
                  </button>
                </div>
              </div>

              {sendMode === "schedule" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 items-start">
                  <div className="rounded-2xl border border-[#e5ece8] bg-white p-3.5 shadow-xs">
                    <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          if (calMonth === 0) {
                            setCalMonth(11);
                            setCalYear((y) => y - 1);
                          } else {
                            setCalMonth((m) => m - 1);
                          }
                        }}
                        className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-sm font-bold text-slate-800">
                        {MONTHS[calMonth]} {calYear}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (calMonth === 11) {
                            setCalMonth(0);
                            setCalYear((y) => y + 1);
                          } else {
                            setCalMonth((m) => m + 1);
                          }
                        }}
                        className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400 mb-1">
                      {WEEKDAYS.map((w, idx) => (
                        <span key={idx}>{w}</span>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center text-xs">
                      {calendarCells.map((day, idx) => {
                        if (!day) return <span key={idx} />;
                        const isSelected = day === selectedDay;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedDay(day)}
                            className={`h-8 w-8 mx-auto rounded-full font-semibold transition-colors ${
                              isSelected
                                ? "bg-[#16a34a] text-white shadow-xs"
                                : "text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-3 bg-[#f7faf8] rounded-2xl border border-[#e5ece8] p-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                      <CalendarIcon className="w-4 h-4 text-emerald-600" />
                      Selected Broadcast Slot
                    </div>
                    <p className="text-sm font-extrabold text-emerald-700">
                      {MONTHS[calMonth]} {selectedDay}, {calYear}
                    </p>
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1">
                        <Clock className="w-3.5 h-3.5" />
                        Send Time
                      </label>
                      <input
                        type="time"
                        value={scheduleTime}
                        onChange={(e) => setScheduleTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#dce6e0] bg-white text-sm font-semibold"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-0 bg-white rounded-3xl border border-[#e5ece8] p-5 flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    Campaign Preview
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Previewing as {sampleName} ({sampleStudentId})
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                  Live Mockup
                </span>
              </div>

              <WhatsAppPhonePreview
                messageBody={messageBody}
                sampleName={sampleName}
                sampleStudentId={sampleStudentId}
                sampleBatch={sampleBatch}
                headerImageLabel={headerImageLabel || undefined}
                ctaLabel={ctaLabel || undefined}
              />
            </div>
          </div>
        </div>

        <div className="bg-white px-6 py-4 border-t border-[#e5ece8] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Ready to {sendMode === "schedule" ? "schedule" : "send"} to{" "}
            <strong className="text-slate-900">
              {recipientEstimate.toLocaleString()}
            </strong>{" "}
            valid students in PostgreSQL
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded-xl border border-[#dce6e0] text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={recipientEstimate === 0 || submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] disabled:opacity-45 text-white text-sm font-semibold shadow-sm shadow-emerald-600/20"
            >
              <Rocket className="w-4 h-4" />
              {submitting
                ? "Creating in Database..."
                : sendMode === "schedule"
                  ? "Schedule Campaign"
                  : "Launch Bulk Campaign"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
