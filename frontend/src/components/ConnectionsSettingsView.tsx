"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  QrCode,
  ShieldCheck,
  Sliders,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useSaasStore } from "@/context/saas-store";

export function ConnectionsView() {
  const { whatsappConnected, setWhatsappConnected, connectedPhone, showToast } =
    useSaasStore();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl border border-[#e5ece8] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              WhatsApp Business Connection
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Connect via Official Cloud API or Multi-Device QR Session
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
              whatsappConnected
                ? "bg-emerald-100 text-emerald-700"
                : "bg-rose-100 text-rose-700"
            }`}
          >
            {whatsappConnected ? (
              <>
                <Wifi className="w-3.5 h-3.5" />
                Connected
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                Disconnected
              </>
            )}
          </span>
        </div>

        {whatsappConnected ? (
          <div className="rounded-2xl bg-[#effcf4] border border-emerald-200 p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#16a34a] text-white flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  EduPulse Official Sender
                </p>
                <p className="text-xs font-mono text-emerald-800">
                  {connectedPhone}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs pt-2 border-t border-emerald-200/70">
              <div>
                <p className="text-slate-500">Daily Limit</p>
                <p className="font-bold text-slate-900 mt-0.5">25,000 / day</p>
              </div>
              <div>
                <p className="text-slate-500">Quality Rating</p>
                <p className="font-bold text-emerald-700 mt-0.5">High (Green)</p>
              </div>
              <div>
                <p className="text-slate-500">Queue Speed</p>
                <p className="font-bold text-slate-900 mt-0.5">60 msg / min</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setWhatsappConnected(false);
                showToast("WhatsApp session disconnected");
              }}
              className="px-4 py-2 rounded-xl border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 text-xs font-semibold"
            >
              Disconnect Session
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#cbd9d1] bg-[#fafdfb] p-6 text-center space-y-4">
            <div className="w-32 h-32 mx-auto rounded-2xl bg-white border border-[#e5ece8] flex items-center justify-center shadow-xs">
              <QrCode className="w-20 h-20 text-slate-800" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                Scan QR Code with WhatsApp Business
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Open WhatsApp → Linked Devices → Link a Device
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setWhatsappConnected(true);
                showToast("WhatsApp session connected successfully!");
              }}
              className="px-5 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-semibold"
            >
              Simulate QR Link Success
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-[#e5ece8] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h3 className="text-base font-bold text-slate-900">
            20,000+ Bulk Delivery Safety Rules
          </h3>
        </div>
        <ul className="space-y-3 text-xs text-slate-600 leading-relaxed">
          <li className="p-3 rounded-xl bg-[#f7faf8] border border-[#e5ece8]">
            <strong className="text-slate-900 block mb-0.5">
              Automatic Phone Validation
            </strong>
            Invalid numbers and opted-out students are excluded automatically
            before bulk campaigns start.
          </li>
          <li className="p-3 rounded-xl bg-[#f7faf8] border border-[#e5ece8]">
            <strong className="text-slate-900 block mb-0.5">
              Smart Batch Throttling
            </strong>
            Large 20,000-student broadcasts are split into safe 500-student
            waves with randomized intervals.
          </li>
          <li className="p-3 rounded-xl bg-[#f7faf8] border border-[#e5ece8]">
            <strong className="text-slate-900 block mb-0.5">
              Webhook Receipt Tracking
            </strong>
            Tracks Sent, Delivered, Read, and Failed reasons per student for
            instant CSV/Excel export.
          </li>
        </ul>
      </div>
    </div>
  );
}

export function SettingsView() {
  const { showToast } = useSaasStore();
  const [instituteName, setInstituteName] = useState("EduPulse Academy");
  const [rateLimit, setRateLimit] = useState("60");
  const [countryPrefix, setCountryPrefix] = useState("+94");

  return (
    <div className="max-w-2xl bg-white rounded-2xl border border-[#e5ece8] p-6 space-y-5">
      <div className="flex items-center gap-2.5">
        <Sliders className="w-5 h-5 text-emerald-600" />
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Workspace & Bulk Sender Settings
          </h3>
          <p className="text-xs text-slate-500">
            Configure sender defaults, country code normalization, and queue
            rate limits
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
          onClick={() => showToast("Workspace settings saved")}
          className="px-5 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-semibold"
        >
          Save Settings
        </button>
      </div>
    </div>
  );
}
