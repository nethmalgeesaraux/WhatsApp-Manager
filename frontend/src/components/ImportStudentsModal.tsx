"use client";

import React, { useState } from "react";
import * as XLSX from "xlsx";
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  UploadCloud,
  X,
} from "lucide-react";
import { useSaasStore } from "@/context/saas-store";
import { DEFAULT_BATCH_OPTIONS } from "@/lib/constants";
import {
  downloadSampleStudentExcelTemplate,
  normalizePhoneNumber,
} from "@/lib/export-utils";

interface PreviewRow {
  name: string;
  phone: string;
  batch: string;
  district: string;
}

export function ImportStudentsModal() {
  const {
    isImportModalOpen,
    setImportModalOpen,
    importStudentsFile,
    analytics,
    showToast,
  } = useSaasStore();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedPreview, setParsedPreview] = useState<PreviewRow[]>([]);
  const [totalDetected, setTotalDetected] = useState(0);
  const [defaultBatch, setDefaultBatch] = useState<string>(
    DEFAULT_BATCH_OPTIONS[0],
  );
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [summary, setSummary] = useState<{
    added: number;
    duplicates: number;
    invalid: number;
    totalStudents: number;
  } | null>(null);

  if (!isImportModalOpen) return null;

  const handleFilePick = async (file: File) => {
    setSummary(null);
    setSelectedFile(file);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        firstSheet,
        { defval: "" },
      );

      setTotalDetected(json.length);
      const preview: PreviewRow[] = json.slice(0, 6).map((row, idx) => {
        const entries = Object.entries(row);
        const findCol = (keys: string[]) => {
          const hit = entries.find(([k]) =>
            keys.some((needle) => k.toLowerCase().includes(needle)),
          );
          return hit ? String(hit[1]).trim() : "";
        };

        return {
          name: findCol(["name", "student"]) || `Student ${idx + 1}`,
          phone: findCol(["phone", "mobile", "whatsapp", "tel", "number"]),
          batch: findCol(["batch", "class", "course"]) || defaultBatch,
          district: findCol(["district", "city", "branch"]) || "Colombo",
        };
      });
      setParsedPreview(preview);
    } catch {
      showToast("Unable to preview spreadsheet. Try a valid .xlsx or .csv file.");
    }
  };

  const handleImportConfirm = async () => {
    if (!selectedFile) return;
    setUploading(true);
    try {
      const res = await importStudentsFile(selectedFile, defaultBatch);
      setSummary(res);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setImportModalOpen(false);
    setSelectedFile(null);
    setParsedPreview([]);
    setTotalDetected(0);
    setSummary(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-[#e3ece6] shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[#eef2ef] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Upload Student Numbers to PostgreSQL (Excel / CSV)
              </h3>
              <p className="text-xs text-slate-500">
                Currently {(analytics?.totalStudents ?? 0).toLocaleString()}{" "}
                students stored • Supports 20,000+ rows per upload
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#f7faf8] border border-[#e5ece8] rounded-2xl p-3.5">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">
                Default Batch:
              </span>
              <input
                value={defaultBatch}
                onChange={(e) => setDefaultBatch(e.target.value)}
                list="import-batch-list"
                className="px-2.5 py-1 rounded-lg bg-white border border-[#dce6e0] text-xs font-medium text-slate-800"
              />
              <datalist id="import-batch-list">
                {DEFAULT_BATCH_OPTIONS.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>

            <button
              type="button"
              onClick={downloadSampleStudentExcelTemplate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#dce6e0] hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <Download className="w-3.5 h-3.5" />
              Download Sample .xlsx Template
            </button>
          </div>

          <label
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (f) void handleFilePick(f);
            }}
            className={`block cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
              isDragging
                ? "border-emerald-500 bg-emerald-50/70"
                : "border-[#d4e2da] bg-[#fafdfb] hover:border-emerald-400 hover:bg-emerald-50/30"
            }`}
          >
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFilePick(f);
              }}
            />
            <div className="w-12 h-12 rounded-2xl bg-emerald-100/80 text-emerald-700 flex items-center justify-center mx-auto mb-3">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-900">
              {selectedFile
                ? `Selected: ${selectedFile.name}`
                : "Drop your Excel (.xlsx, .xls) or CSV file here"}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Uploaded directly to NestJS & Supabase PostgreSQL • Columns: Name,
              Phone, Batch, District
            </p>
          </label>

          {summary && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-3 text-sm text-emerald-900">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="font-bold">
                  Saved {summary.added.toLocaleString()} new students to
                  Supabase PostgreSQL!
                </p>
                <p className="text-xs text-emerald-700 mt-0.5">
                  {summary.duplicates} duplicates skipped • {summary.invalid}{" "}
                  invalid format • Total DB:{" "}
                  {summary.totalStudents.toLocaleString()}
                </p>
              </div>
            </div>
          )}

          {parsedPreview.length > 0 && (
            <div className="border border-[#e5ece8] rounded-2xl overflow-hidden">
              <div className="px-4 py-2.5 bg-[#f7faf8] border-b border-[#e5ece8] flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800">
                  Preview ({totalDetected.toLocaleString()} rows detected)
                </span>
                <span className="text-slate-500">Showing first 6 rows</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white text-slate-500 border-b border-slate-100">
                    <tr>
                      <th className="px-4 py-2">Name</th>
                      <th className="px-4 py-2">Normalized Phone</th>
                      <th className="px-4 py-2">Batch</th>
                      <th className="px-4 py-2">District</th>
                      <th className="px-4 py-2">Validation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsedPreview.map((row, idx) => {
                      const norm = normalizePhoneNumber(row.phone);
                      return (
                        <tr key={idx}>
                          <td className="px-4 py-2 font-semibold text-slate-800">
                            {row.name}
                          </td>
                          <td className="px-4 py-2 font-mono text-slate-700">
                            {norm.formatted || "—"}
                          </td>
                          <td className="px-4 py-2 text-slate-600">
                            {row.batch}
                          </td>
                          <td className="px-4 py-2 text-slate-600">
                            {row.district}
                          </td>
                          <td className="px-4 py-2">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                norm.valid
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-rose-100 text-rose-700"
                              }`}
                            >
                              {norm.valid ? "Valid WA" : "Invalid"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#eef2ef] bg-[#fafdfb] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 rounded-xl border border-[#dce6e0] text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            {summary ? "Done" : "Cancel"}
          </button>
          {!summary && (
            <button
              type="button"
              disabled={!selectedFile || uploading}
              onClick={() => void handleImportConfirm()}
              className="px-5 py-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-xs transition-colors"
            >
              {uploading
                ? "Uploading to Database..."
                : `Upload ${totalDetected > 0 ? totalDetected.toLocaleString() : ""} Students`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
