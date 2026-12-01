"use client";

import React from "react";
import { CheckCheck, ExternalLink, FileText, Rocket } from "lucide-react";
import { useSaasStore } from "@/context/saas-store";
import { resolveTemplateVariables } from "@/components/WhatsAppPhonePreview";

export function TemplatesView() {
  const { templates, openCampaignWithTemplate } = useSaasStore();

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#e5ece8] p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            WhatsApp Message Templates
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pre-approved dynamic templates supporting {"{{name}}"}, {"{{studentId}}"}, and {"{{batch}}"}
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
          {templates.filter((t) => t.status === "Approved").length} Approved Templates
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {templates.map((t) => (
          <div
            key={t.id}
            className="bg-white rounded-2xl border border-[#e5ece8] p-5 flex flex-col justify-between space-y-4 hover:border-emerald-300 transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <FileText className="w-3.5 h-3.5 text-emerald-600" />
                  {t.category}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    t.status === "Approved"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {t.status}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900">{t.name}</h3>

              <div className="rounded-2xl bg-[#eaf6ec] border border-emerald-200/70 p-3.5 space-y-2">
                {t.headerImageLabel && (
                  <p className="text-[11px] font-semibold text-emerald-900 bg-white/70 px-2 py-1 rounded-md">
                    📎 {t.headerImageLabel}
                  </p>
                )}
                <p className="text-xs text-slate-800 whitespace-pre-line leading-relaxed">
                  {resolveTemplateVariables(t.body)}
                </p>
                <div className="flex items-center justify-end gap-1 text-[10px] text-slate-500">
                  <span>10:30 AM</span>
                  <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                </div>
              </div>

              {t.ctaLabel && (
                <div className="py-1.5 px-3 rounded-xl border border-[#dce6e0] text-center text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5">
                  <ExternalLink className="w-3 h-3 text-emerald-600" />
                  {t.ctaLabel}
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-[#eef2ef] flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Used in {t.usedCount} campaigns
              </span>
              <button
                type="button"
                onClick={() => openCampaignWithTemplate(t)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-semibold"
              >
                <Rocket className="w-3.5 h-3.5" />
                Use in Campaign
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
