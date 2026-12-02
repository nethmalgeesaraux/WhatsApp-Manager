import * as XLSX from "xlsx";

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
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "students-import-template.xlsx";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
