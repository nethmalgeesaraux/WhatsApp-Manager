"use client";

import React from "react";
import { CheckCheck, ExternalLink, ImageIcon, Phone, Video } from "lucide-react";

interface WhatsAppPhonePreviewProps {
  messageBody: string;
  sampleName?: string;
  sampleStudentId?: string;
  sampleBatch?: string;
  headerImageLabel?: string;
  ctaLabel?: string;
  studentReplyPreview?: string;
}

export function resolveTemplateVariables(
  body: string,
  sampleName = "Kasun Perera",
  sampleStudentId = "STU-00001",
  sampleBatch = "2026 A/L Physics",
) {
  return body
    .replace(/\{\{name\}\}/gi, sampleName)
    .replace(/\{\{studentId\}\}/gi, sampleStudentId)
    .replace(/\{\{batch\}\}/gi, sampleBatch);
}

export function WhatsAppPhonePreview({
  messageBody,
  sampleName = "Kasun Perera",
  sampleStudentId = "STU-00001",
  sampleBatch = "2026 A/L Physics",
  headerImageLabel,
  ctaLabel,
  studentReplyPreview = "Thank you sir! Got the details 👍",
}: WhatsAppPhonePreviewProps) {
  const renderedText = resolveTemplateVariables(
    messageBody || "Hi {{name}}, your class reminder goes here...",
    sampleName,
    sampleStudentId,
    sampleBatch,
  );

  return (
    <div className="mx-auto w-[280px] sm:w-[296px] rounded-[38px] bg-slate-900 p-2.5 shadow-2xl border-[3px] border-slate-800 select-none">
      {/* Dynamic Island / Speaker */}
      <div className="bg-white rounded-[30px] overflow-hidden flex flex-col h-[515px]">
        {/* Status bar */}
        <div className="bg-[#075e54] text-white px-5 pt-2.5 pb-1 flex items-center justify-between text-[10px] font-semibold">
          <span>10:49</span>
          <div className="w-16 h-3.5 rounded-full bg-black/80" />
          <span>5G • 98%</span>
        </div>

        {/* WhatsApp Top Bar */}
        <div className="bg-[#075e54] text-white px-3 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-emerald-400 text-slate-900 font-bold text-xs flex items-center justify-center shrink-0">
              EA
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-semibold leading-tight truncate">
                EduPulse Academy
              </p>
              <p className="text-[10px] text-emerald-100 leading-tight">
                Official Business Account
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 text-white/90">
            <Video className="w-3.5 h-3.5" />
            <Phone className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Chat Wallpaper Area (Image 6 inspired) */}
        <div className="flex-1 wa-chat-wallpaper p-3 overflow-y-auto space-y-2.5">
          <div className="mx-auto w-fit px-2.5 py-0.5 rounded-full bg-white/85 text-[10px] font-medium text-slate-600 shadow-xs">
            Today
          </div>

          {/* Broadcast Message Bubble */}
          <div className="max-w-[92%] bg-white rounded-2xl rounded-tl-sm shadow-sm overflow-hidden border border-black/5">
            {headerImageLabel && (
              <div className="h-28 bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 p-3 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between text-[10px] opacity-90">
                  <span className="inline-flex items-center gap-1 bg-black/20 px-2 py-0.5 rounded-full">
                    <ImageIcon className="w-3 h-3" />
                    Media Header
                  </span>
                  <span>EduPulse</span>
                </div>
                <div>
                  <p className="text-xs font-bold leading-snug line-clamp-2">
                    {headerImageLabel}
                  </p>
                </div>
              </div>
            )}

            <div className="p-2.5">
              <p className="text-[11.5px] leading-[1.45] text-slate-800 whitespace-pre-line break-words">
                {renderedText}
              </p>
              <div className="mt-1 flex items-center justify-end gap-1 text-[9.5px] text-slate-400">
                <span>10:49 AM</span>
                <CheckCheck className="w-3.5 h-3.5 text-sky-500" />
              </div>
            </div>

            {ctaLabel && (
              <div className="border-t border-slate-100 py-2 px-3 flex items-center justify-center gap-1.5 text-[11.5px] font-semibold text-sky-600 bg-slate-50/70">
                <ExternalLink className="w-3 h-3" />
                <span>{ctaLabel}</span>
              </div>
            )}
          </div>

          {/* Student Reply Bubble (Image 6) */}
          {studentReplyPreview && (
            <div className="ml-auto max-w-[84%] bg-[#dcf8c6] rounded-2xl rounded-tr-sm px-2.5 py-2 shadow-sm border border-black/5">
              <p className="text-[11.5px] leading-[1.4] text-slate-800">
                {studentReplyPreview}
              </p>
              <div className="mt-0.5 flex items-center justify-end gap-1 text-[9.5px] text-slate-500">
                <span>10:51 AM</span>
              </div>
            </div>
          )}
        </div>

        {/* Fake Input Bar */}
        <div className="bg-[#f0f2f5] px-2.5 py-2 flex items-center gap-2 border-t border-slate-200">
          <div className="flex-1 bg-white rounded-full px-3 py-1.5 text-[10.5px] text-slate-400 border border-slate-200">
            Message
          </div>
          <div className="w-7 h-7 rounded-full bg-[#16a34a] flex items-center justify-center text-white text-xs font-bold">
            ➤
          </div>
        </div>
      </div>
    </div>
  );
}
