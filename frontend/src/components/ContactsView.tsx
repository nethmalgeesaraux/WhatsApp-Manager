"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  MessageSquare,
  Plus,
  Search,
  Send,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useSaasStore } from "@/context/saas-store";
import { downloadStudentsCsv } from "@/lib/export-utils";
import { SRI_LANKA_DISTRICTS, STUDENT_BATCHES } from "@/lib/mock-data";
import type { StudentStatus } from "@/types/saas";

const PAGE_SIZE = 25;

export function ContactsView() {
  const {
    students,
    setImportModalOpen,
    addStudent,
    openChatWithStudent,
    openCampaignWithStudents,
    showToast,
  } = useSaasStore();

  const [search, setSearch] = useState("");
  const [batchFilter, setBatchFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<"All" | StudentStatus>("All");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newBatch, setNewBatch] = useState<string>(STUDENT_BATCHES[0]);
  const [newDistrict, setNewDistrict] = useState<string>(SRI_LANKA_DISTRICTS[0]);

  const counts = useMemo(() => {
    let valid = 0;
    let optedOut = 0;
    let invalid = 0;
    for (const s of students) {
      if (s.status === "Valid") valid++;
      else if (s.status === "Opted-Out") optedOut++;
      else invalid++;
    }
    return { valid, optedOut, invalid };
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (batchFilter !== "All" && s.batch !== batchFilter) return false;
      if (statusFilter !== "All" && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q) ||
        s.studentCode.toLowerCase().includes(q) ||
        s.district.toLowerCase().includes(q) ||
        s.batch.toLowerCase().includes(q)
      );
    });
  }, [students, search, batchFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pageRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredStudents.slice(start, start + PAGE_SIZE);
  }, [filteredStudents, safePage]);

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const togglePageAll = () => {
    const allSelected =
      pageRows.length > 0 && pageRows.every((r) => selectedIds.has(r.id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const r of pageRows) {
        if (allSelected) next.delete(r.id);
        else next.add(r.id);
      }
      return next;
    });
  };

  const handleAddSingle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    addStudent({
      name: newName,
      phone: newPhone,
      batch: newBatch,
      district: newDistrict,
    });
    setNewName("");
    setNewPhone("");
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Database Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#e5ece8] p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Total Student Numbers
            </p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {students.length.toLocaleString()}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5ece8] p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Valid WhatsApp Ready
            </p>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">
              {counts.valid.toLocaleString()}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5ece8] p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Opted-Out</p>
            <p className="text-2xl font-extrabold text-amber-600 mt-1">
              {counts.optedOut.toLocaleString()}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-xs font-bold">
            STOP
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5ece8] p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              Invalid / Unregistered
            </p>
            <p className="text-2xl font-extrabold text-rose-600 mt-1">
              {counts.invalid.toLocaleString()}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-xs font-bold">
            !
          </div>
        </div>
      </div>

      {/* Search, Filter & Import Toolbar */}
      <div className="bg-white rounded-2xl border border-[#e5ece8] p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by Student Name, +94 / 07X Phone, ID (STU-00001) or District..."
                className="w-full pl-9 pr-8 py-2.5 text-sm bg-[#f7faf8] border border-[#dce6e0] rounded-xl focus:outline-none focus:bg-white focus:border-emerald-500"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <select
              value={batchFilter}
              onChange={(e) => {
                setBatchFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2.5 text-xs font-semibold text-slate-700 bg-[#f7faf8] border border-[#dce6e0] rounded-xl focus:outline-none focus:border-emerald-500"
            >
              <option value="All">All Batches</option>
              {STUDENT_BATCHES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "All" | StudentStatus);
                setPage(1);
              }}
              className="px-3 py-2.5 text-xs font-semibold text-slate-700 bg-[#f7faf8] border border-[#dce6e0] rounded-xl focus:outline-none focus:border-emerald-500"
            >
              <option value="All">All Statuses</option>
              <option value="Valid">Valid</option>
              <option value="Opted-Out">Opted-Out</option>
              <option value="Invalid">Invalid</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                downloadStudentsCsv(
                  filteredStudents.slice(0, 5000),
                  "filtered-students.csv",
                );
                showToast(
                  `Exported ${Math.min(filteredStudents.length, 5000).toLocaleString()} student records to CSV`,
                );
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#dce6e0] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>

            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#dce6e0] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Add Student
            </button>

            <button
              type="button"
              onClick={() => setImportModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Upload Excel / CSV
            </button>
          </div>
        </div>

        {/* Selection / Filtered Broadcast Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#eef2ef] text-xs">
          <p className="text-slate-600">
            Showing{" "}
            <span className="font-bold text-slate-900">
              {filteredStudents.length.toLocaleString()}
            </span>{" "}
            matching students
            {selectedIds.size > 0 && (
              <span className="ml-2 text-emerald-700 font-semibold">
                ({selectedIds.size} selected)
              </span>
            )}
          </p>

          <div className="flex items-center gap-2">
            {selectedIds.size > 0 && (
              <button
                type="button"
                onClick={() => {
                  const chosen = students.filter((s) => selectedIds.has(s.id));
                  openCampaignWithStudents(
                    chosen,
                    `${chosen.length} Selected Students`,
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
              >
                <Send className="w-3.5 h-3.5" />
                Campaign to {selectedIds.size} Selected
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                openCampaignWithStudents(
                  filteredStudents.filter((s) => s.status === "Valid"),
                  batchFilter === "All" ? "Filtered Students" : batchFilter,
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold hover:bg-emerald-100"
            >
              <Send className="w-3.5 h-3.5" />
              Send Campaign to Filtered ({filteredStudents.length.toLocaleString()})
            </button>
          </div>
        </div>
      </div>

      {/* Students Data Table */}
      <div className="bg-white rounded-2xl border border-[#e5ece8] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f7faf8] text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-[#e5ece8]">
              <tr>
                <th className="px-4 py-3 w-10">
                  <input
                    type="checkbox"
                    checked={
                      pageRows.length > 0 &&
                      pageRows.every((r) => selectedIds.has(r.id))
                    }
                    onChange={togglePageAll}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                </th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">WhatsApp Number</th>
                <th className="px-4 py-3">Batch</th>
                <th className="px-4 py-3">District</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Messaged</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2ef]">
              {pageRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    No students matched your search or filter criteria.
                  </td>
                </tr>
              ) : (
                pageRows.map((s) => (
                  <tr key={s.id} className="hover:bg-[#f9fcfa]">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(s.id)}
                        onChange={() => toggleRow(s.id)}
                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{s.name}</p>
                      <p className="text-xs font-mono text-slate-400">
                        {s.studentCode}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">
                      {s.phone}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-medium border border-emerald-100">
                        {s.batch}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {s.district}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          s.status === "Valid"
                            ? "bg-emerald-100 text-emerald-700"
                            : s.status === "Opted-Out"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {s.lastMessagedAt}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openChatWithStudent(s)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white text-xs font-semibold transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Message
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-5 py-3.5 border-t border-[#eef2ef] bg-[#fafdfb] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span>
            Page <strong className="text-slate-900">{safePage}</strong> of{" "}
            <strong className="text-slate-900">
              {totalPages.toLocaleString()}
            </strong>{" "}
            ({filteredStudents.length.toLocaleString()} records)
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#dce6e0] bg-white hover:bg-slate-50 disabled:opacity-40 font-semibold"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#dce6e0] bg-white hover:bg-slate-50 disabled:opacity-40 font-semibold"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add Single Student Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <form
            onSubmit={handleAddSingle}
            className="bg-white rounded-2xl border border-[#e3ece6] shadow-2xl w-full max-w-md p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-600" />
                Add New Student Number
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Student Name
                </label>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Kavindu Perera"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#dce6e0] focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  WhatsApp Phone Number
                </label>
                <input
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="e.g. 0771234567 or +94771234567"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#dce6e0] font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Batch / Class
                  </label>
                  <select
                    value={newBatch}
                    onChange={(e) => setNewBatch(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#dce6e0] bg-white text-xs font-medium"
                  >
                    {STUDENT_BATCHES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    District
                  </label>
                  <select
                    value={newDistrict}
                    onChange={(e) => setNewDistrict(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#dce6e0] bg-white text-xs font-medium"
                  >
                    {SRI_LANKA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#dce6e0] text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-semibold"
              >
                Save Student
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
