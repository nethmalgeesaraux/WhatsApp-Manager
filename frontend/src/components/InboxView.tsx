"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCheck, Search, Send, Sparkles } from "lucide-react";
import { useSaasStore } from "@/context/saas-store";
import { fetchStudents } from "@/lib/api-client";
import { resolveTemplateVariables } from "@/components/WhatsAppPhonePreview";
import type { Student } from "@/types/saas";

export function InboxView() {
  const {
    conversations,
    activeConversationId,
    setActiveConversationId,
    templates,
    sendDirectMessage,
    showToast,
  } = useSaasStore();

  const [convSearch, setConvSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [dbMatches, setDbMatches] = useState<Student[]>([]);
  const [sending, setSending] = useState(false);

  const activeConv = useMemo(
    () =>
      conversations.find((c) => c.id === activeConversationId) ??
      conversations[0],
    [conversations, activeConversationId],
  );

  const filteredConversations = useMemo(() => {
    const q = convSearch.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.studentName.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.studentCode.toLowerCase().includes(q),
    );
  }, [conversations, convSearch]);

  useEffect(() => {
    const q = convSearch.trim();
    const existingIds = new Set(conversations.map((c) => c.studentId));
    const timer = setTimeout(() => {
      if (q.length < 2) {
        setDbMatches([]);
        return;
      }
      void fetchStudents({ search: q, page: 1, pageSize: 6 })
        .then((res) =>
          setDbMatches(res.items.filter((s) => !existingIds.has(s.id))),
        )
        .catch(() => setDbMatches([]));
    }, 220);
    return () => clearTimeout(timer);
  }, [convSearch, conversations]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !activeConv || sending) return;
    setSending(true);
    try {
      await sendDirectMessage(
        {
          id: activeConv.studentId,
          studentCode: activeConv.studentCode,
          name: activeConv.studentName,
          phone: activeConv.phone,
          batch: activeConv.batch,
          district: "",
          status: "VALID",
          lastMessagedAt: null,
          createdAt: "",
        },
        draft.trim(),
      );
      setDraft("");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#e5ece8] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
      <div className="lg:col-span-4 border-r border-[#e5ece8] flex flex-col">
        <div className="p-4 border-b border-[#eef2ef] space-y-3">
          <h3 className="text-sm font-bold text-slate-900">
            Student WhatsApp Inbox
          </h3>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={convSearch}
              onChange={(e) => setConvSearch(e.target.value)}
              placeholder="Search student or +94 77..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#f7faf8] border border-[#dce6e0] rounded-xl focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#f1f5f3]">
          {filteredConversations.length === 0 && dbMatches.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No conversations yet. Search a student above or click
              &ldquo;Message&rdquo; from Contacts.
            </div>
          ) : (
            filteredConversations.map((c) => {
              const active = activeConv?.id === c.id;
              const lastMsg = c.messages[c.messages.length - 1];
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveConversationId(c.id)}
                  className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors ${
                    active ? "bg-emerald-50/75" : "hover:bg-[#f8fbf9]"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {c.studentName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {c.studentName}
                      </p>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {c.lastTime}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-500">
                      {c.phone}
                    </p>
                    <p className="text-xs text-slate-600 truncate mt-1">
                      {lastMsg ? lastMsg.text : "Start a new conversation"}
                    </p>
                  </div>
                  {c.unread > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#16a34a] text-white text-[10px] font-bold">
                      {c.unread}
                    </span>
                  )}
                </button>
              );
            })
          )}

          {dbMatches.length > 0 && (
            <div className="p-3 bg-[#f7faf8]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Start Chat from PostgreSQL
              </p>
              <div className="space-y-1.5">
                {dbMatches.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      void sendDirectMessage(
                        s,
                        `Hi ${s.name} 👋 Checking in regarding your ${s.batch} class.`,
                      );
                      setConvSearch("");
                    }}
                    className="w-full text-left p-2 rounded-xl bg-white border border-[#e2eae5] hover:border-emerald-400 text-xs flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-slate-800">{s.name}</p>
                      <p className="text-[11px] font-mono text-slate-500">
                        {s.phone}
                      </p>
                    </div>
                    <span className="text-emerald-700 font-semibold">
                      Say Hi →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-8 flex flex-col">
        {activeConv ? (
          <>
            <div className="px-5 py-3.5 border-b border-[#eef2ef] flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center">
                  {activeConv.studentName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {activeConv.studentName}{" "}
                    <span className="text-xs font-mono font-normal text-slate-400">
                      ({activeConv.studentCode})
                    </span>
                  </p>
                  <p className="text-xs text-slate-500">
                    {activeConv.phone} • {activeConv.batch}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                WhatsApp Ready
              </span>
            </div>

            <div className="flex-1 wa-chat-wallpaper p-5 space-y-3 overflow-y-auto max-h-[430px]">
              {activeConv.messages.length === 0 ? (
                <div className="mx-auto w-fit px-4 py-2 rounded-xl bg-white/90 text-xs text-slate-600 shadow-xs">
                  Send a direct WhatsApp message to {activeConv.studentName}{" "}
                  below.
                </div>
              ) : (
                activeConv.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 shadow-xs text-sm ${
                      m.sender === "admin"
                        ? "ml-auto bg-[#dcf8c6] text-slate-900 rounded-tr-sm"
                        : "bg-white text-slate-800 rounded-tl-sm"
                    }`}
                  >
                    <p className="whitespace-pre-line leading-relaxed">
                      {m.text}
                    </p>
                    <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-500">
                      <span>{m.time}</span>
                      {m.sender === "admin" && (
                        <CheckCheck
                          className={`w-3.5 h-3.5 ${
                            m.status === "Read"
                              ? "text-sky-500"
                              : "text-emerald-600"
                          }`}
                        />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="px-4 py-2 bg-[#f8fbf9] border-t border-[#e5ece8] flex items-center gap-2 overflow-x-auto">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 shrink-0">
                <Sparkles className="w-3 h-3 text-emerald-600" />
                Quick Insert:
              </span>
              {templates.slice(0, 3).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    setDraft(
                      resolveTemplateVariables(
                        t.body,
                        activeConv.studentName,
                        activeConv.studentCode,
                        activeConv.batch,
                      ),
                    )
                  }
                  className="shrink-0 px-2.5 py-1 rounded-lg bg-white border border-[#dce6e0] hover:border-emerald-400 text-[11px] font-semibold text-slate-700"
                >
                  {t.name}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => void handleSend(e)}
              className="p-3.5 bg-white border-t border-[#e5ece8] flex items-center gap-2.5"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Type a WhatsApp message to ${activeConv.studentName}...`}
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#dce6e0] text-sm focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] disabled:opacity-50 text-white text-sm font-semibold shadow-xs"
              >
                <Send className="w-4 h-4" />
                {sending ? "Sending..." : "Send"}
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8 text-center text-sm text-slate-500">
            Select a student conversation or search a student in Contacts to
            start messaging.
          </div>
        )}
      </div>
    </div>
  );
}
