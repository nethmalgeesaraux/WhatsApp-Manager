import * as XLSX from "xlsx";
import type { Campaign, Student } from "@/types/saas";

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function normalizePhoneNumber(raw: string): {
  formatted: string;
  valid: boolean;
} {
  const cleaned = raw.replace(/[^\d+]/g, "");
  if (!cleaned) return { formatted: raw.trim(), valid: false };

  let digits = cleaned.startsWith("+") ? cleaned.slice(1) : cleaned;
  if (digits.startsWith("0") && digits.length === 10) {
    digits = "94" + digits.slice(1);
  } else if (digits.length === 9 && digits.startsWith("7")) {
    digits = "94" + digits;
  }

  const valid = digits.length >= 10 && digits.length <= 15;
  return { formatted: `+${digits}`, valid };
}

export function downloadStudentsCsv(students: Student[], filename: string) {
  const headers = [
    "Student ID",
    "Name",
    "Phone",
    "Batch",
    "District",
    "Status",
    "Last Messaged",
  ];
  const rows = students.map((s) => [
    s.studentCode,
    `"${s.name.replace(/"/g, '""')}"`,
    s.phone,
    `"${s.batch}"`,
    `"${s.district}"`,
    s.status,
    `"${s.lastMessagedAt}"`,
  ]);
  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  triggerDownload(
    new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    filename,
  );
}

export function downloadSampleStudentExcelTemplate() {
  const sampleRows = [
    {
      Name: "Kavindu Jayawardena",
      Phone: "0771234567",
      Batch: "2026 A/L Physics",
      District: "Colombo",
    },
    {
      Name: "Dilini Rathnayake",
      Phone: "+94714567890",
      Batch: "2026 A/L Chemistry",
      District: "Kandy",
    },
    {
      Name: "Pasindu Fernando",
      Phone: "0769876543",
      Batch: "ICT Mastery",
      District: "Galle",
    },
  ];
  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
  const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  triggerDownload(
    new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
    "students-import-template.xlsx",
  );
}

export function downloadCampaignReportCsv(campaign: Campaign) {
  const summaryLines = [
    `Campaign Code,${campaign.code}`,
    `Campaign Name,"${campaign.name.replace(/"/g, '""')}"`,
    `Status,${campaign.status}`,
    `Total Contacts,${campaign.totalContacts}`,
    `Sent,${campaign.sentCount}`,
    `Delivered,${campaign.deliveredCount}`,
    `Read,${campaign.readCount}`,
    `Replied,${campaign.repliedCount}`,
    `Failed,${campaign.failedCount}`,
    "",
    "Student ID,Student Name,Phone,Batch,Delivery Status,Updated At,Failure Reason",
  ];

  const rows = campaign.recipients.map((r) =>
    [
      r.studentCode,
      `"${r.studentName.replace(/"/g, '""')}"`,
      r.phone,
      `"${r.batch}"`,
      r.status,
      `"${r.updatedAt}"`,
      `"${r.errorReason ?? ""}"`,
    ].join(","),
  );

  const csv = [...summaryLines, ...rows].join("\n");
  triggerDownload(
    new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    `${campaign.code.toLowerCase()}-delivery-report.csv`,
  );
}

export function downloadAllCampaignsExcel(campaigns: Campaign[]) {
  const rows = campaigns.map((c) => ({
    "Campaign Code": c.code,
    "Campaign Name": c.name,
    Status: c.status,
    "Created At": c.createdAt,
    "Scheduled / Completed": c.completedAt ?? c.scheduledFor ?? "In Progress",
    "Total Audience": c.totalContacts,
    Sent: c.sentCount,
    Delivered: c.deliveredCount,
    Read: c.readCount,
    Replied: c.repliedCount,
    Failed: c.failedCount,
    "Delivery Rate %":
      c.sentCount > 0
        ? Number(((c.deliveredCount / c.sentCount) * 100).toFixed(1))
        : 0,
    "Read Rate %":
      c.deliveredCount > 0
        ? Number(((c.readCount / c.deliveredCount) * 100).toFixed(1))
        : 0,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Campaign Summary");
  const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  triggerDownload(
    new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
    "whatsboost-campaign-history-report.xlsx",
  );
}
