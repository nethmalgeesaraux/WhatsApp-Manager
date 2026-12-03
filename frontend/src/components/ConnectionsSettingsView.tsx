"use client";

import React, { useState } from "react";
import { CheckCircle2, ShieldCheck, Sliders, Wifi, WifiOff } from "lucide-react";
import { useSaasStore } from "@/context/saas-store";

export function ConnectionsView() {
  const { workspace, updateWorkspace, showToast } = useSaasStore();
  const [phoneNumberId, setPhoneNumberId] = useState(
    workspace?.whatsappPhoneNumberId ?? "",
  );
  const [accessToken, setAccessToken] = useState("");
  const [connectedPhone, setConnectedPhone] = useState(
    workspace?.connectedPhone ?? "+94 77 450 2026",
  );
  const [saving, setSaving] = useState(false);

  const isCloudConnected = workspace?.whatsappConnected ?? false;

  const handleSaveCloudApi = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateWorkspace({
        connectionMode: "CLOUD_API",
        whatsappConnected: Boolean(
          phoneNumberId.trim() && (accessToken.trim() || workspace?.hasAccessToken),
        ),
        whatsappPhoneNumberId: phoneNumberId.trim(),
        whatsappAccessToken: accessToken.trim() || undefined,
        connectedPhone,
      });
      setAccessToken("");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save config");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form
        onSubmit={(e) => void handleSaveCloudApi(e)}
        className="bg-white rounded-2xl border border-[#e5ece8] p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              WhatsApp Cloud API Connection
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Put WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID in the
              backend .env file. Those values are used for live sending. The
              form below is only needed when the token is not in .env.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
              isCloudConnected
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {isCloudConnected ? (
              <>
                <Wifi className="w-3.5 h-3.5" />
                Live Cloud API
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                Sandbox Mode
              </>
            )}
          </span>
        </div>

        <div className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Display Sender Phone
            </label>
            <input
              value={connectedPhone}
              onChange={(e) => setConnectedPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e0] font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Meta Phone Number ID
            </label>
            <input
              value={phoneNumberId}
              onChange={(e) => setPhoneNumberId(e.target.value)}
              placeholder="e.g. 482910384712345"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e0] font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Permanent Access Token{" "}
              {workspace?.hasAccessToken && (
                <span className="text-emerald-700">(Saved on server)</span>
              )}
            </label>
            <input
              type="password"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              placeholder={
                workspace?.hasAccessToken
                  ? "•••••••••••• (leave blank to keep existing)"
                  : "EAAG..."
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e0] font-mono text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-semibold"
          >
            {saving ? "Saving..." : "Save Cloud API Credentials"}
          </button>
          <button
            type="button"
            onClick={() =>
              void updateWorkspace({
                connectionMode: "SANDBOX",
                whatsappConnected: false,
              })
            }
            className="px-4 py-2.5 rounded-xl border border-[#dce6e0] text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Switch to Sandbox Mode
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-[#e5ece8] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h3 className="text-base font-bold text-slate-900">
            Webhook & Bulk Delivery Architecture
          </h3>
        </div>
        <div className="rounded-xl bg-[#effcf4] border border-emerald-200 p-4 text-xs text-emerald-900 space-y-1">
          <p className="font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Webhook Callback Endpoint
          </p>
          <p className="font-mono text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-emerald-200">
            GET / POST /api/whatsapp/webhook
          </p>
          <p className="text-emerald-800 pt-1">
            Automatically updates Sent, Delivered, Read, Failed counts and logs
            incoming student replies into Inbox.
          </p>
        </div>
      </div>
    </div>
  );
}

export function SettingsView() {
  const { workspace, updateWorkspace } = useSaasStore();
  const [instituteName, setInstituteName] = useState(
    workspace?.instituteName ?? "EduPulse Academy",
  );
  const [rateLimit, setRateLimit] = useState(
    String(workspace?.rateLimitPerMinute ?? 60),
  );
  const [countryPrefix, setCountryPrefix] = useState(
    workspace?.countryPrefix ?? "+94",
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateWorkspace({
        instituteName,
        rateLimitPerMinute: Number(rateLimit),
        countryPrefix,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl bg-white rounded-2xl border border-[#e5ece8] p-6 space-y-5">
      <div className="flex items-center gap-2.5">
        <Sliders className="w-5 h-5 text-emerald-600" />
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Workspace & Bulk Sender Settings
          </h3>
          <p className="text-xs text-slate-500">
            Persisted in Supabase PostgreSQL `WorkspaceConfig` table
          </p>
        </div>
      </div>

      <div className="space-y-4 text-sm">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Institute / Sender Display Name
          </label>
          <input
            value={instituteName}
            onChange={(e) => setInstituteName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e0] focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Default Country Code
            </label>
            <input
              value={countryPrefix}
              onChange={(e) => setCountryPrefix(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e0] font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Bulk Rate Limit (messages/min)
            </label>
            <select
              value={rateLimit}
              onChange={(e) => setRateLimit(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e0] bg-white"
            >
              <option value="30">30 msg/min (Ultra Safe)</option>
              <option value="60">60 msg/min (Balanced)</option>
              <option value="120">120 msg/min (Cloud API High)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
          className="px-5 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] disabled:opacity-50 text-white text-xs font-semibold"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </div>
  );
}
