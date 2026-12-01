import type {
  Campaign,
  CampaignRecipientLog,
  Conversation,
  DailyActivityPoint,
  MessageDeliveryStatus,
  MessageTemplate,
  Student,
  StudentStatus,
} from "@/types/saas";

export const STUDENT_BATCHES = [
  "2026 A/L Physics",
  "2026 A/L Chemistry",
  "2026 A/L Combined Maths",
  "2026 A/L Biology",
  "2025 O/L Science",
  "ICT Mastery",
] as const;

export const SRI_LANKA_DISTRICTS = [
  "Colombo",
  "Gampaha",
  "Kandy",
  "Galle",
  "Kurunegala",
  "Matara",
  "Kalutara",
  "Ratnapura",
  "Kegalle",
  "Anuradhapura",
] as const;

const FIRST_NAMES = [
  "Kasun",
  "Nethmi",
  "Tharindu",
  "Amaya",
  "Dineth",
  "Kavindi",
  "Sahan",
  "Ishara",
  "Ravindu",
  "Hashini",
  "Chamath",
  "Dilshan",
  "Sewwandi",
  "Pasan",
  "Malith",
  "Sanduni",
  "Shehan",
  "Nimasha",
  "Chathura",
  "Upeksha",
  "Nadeesha",
  "Ashen",
  "Sachini",
  "Lakshan",
];

const LAST_NAMES = [
  "Perera",
  "Silva",
  "Fernando",
  "Jayawardena",
  "Bandara",
  "Wickramasinghe",
  "Dissanayake",
  "Gunasekara",
  "Rajapaksha",
  "Herath",
  "Senanayake",
  "Wijesinghe",
  "Karunaratne",
  "Ratnayake",
  "Liyanage",
  "Amarasinghe",
  "De Silva",
  "Ekanayake",
  "Gunawardena",
  "Kulatunga",
];

const CARRIER_PREFIXES = ["77", "71", "76", "75", "70", "72", "74", "78"];

const LAST_MESSAGED_LABELS = [
  "Today, 10:15 AM",
  "Today, 09:42 AM",
  "Yesterday",
  "2 days ago",
  "Nov 28, 2026",
  "Nov 25, 2026",
];

export function generateInitialStudents(count = 20000): Student[] {
  const students: Student[] = new Array(count);

  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 7 + Math.floor(i / 24)) % LAST_NAMES.length];
    const prefix = CARRIER_PREFIXES[i % CARRIER_PREFIXES.length];
    const sevenDigits = String(1000000 + ((i * 397 + 12345) % 8999999)).padStart(
      7,
      "0",
    );
    const batch = STUDENT_BATCHES[i % STUDENT_BATCHES.length];
    const district = SRI_LANKA_DISTRICTS[(i * 3) % SRI_LANKA_DISTRICTS.length];

    let status: StudentStatus = "Valid";
    if (i % 97 === 0) {
      status = "Invalid";
    } else if (i % 63 === 0) {
      status = "Opted-Out";
    }

    students[i] = {
      id: `stu-${i + 1}`,
      studentCode: `STU-${String(i + 1).padStart(5, "0")}`,
      name: `${first} ${last}`,
      phone: `+94${prefix}${sevenDigits}`,
      batch,
      district,
      status,
      lastMessagedAt: LAST_MESSAGED_LABELS[i % LAST_MESSAGED_LABELS.length],
      tags: [batch, district],
    };
  }

  return students;
}

function makeRecipientLogs(
  students: Student[],
  startIdx: number,
  sampleSize: number,
  statuses: MessageDeliveryStatus[],
): CampaignRecipientLog[] {
  const logs: CampaignRecipientLog[] = [];
  for (let i = 0; i < sampleSize; i++) {
    const s = students[(startIdx + i * 17) % students.length];
    const status = statuses[i % statuses.length];
    logs.push({
      id: `log-${startIdx}-${i}`,
      studentCode: s.studentCode,
      studentName: s.name,
      phone: s.phone,
      batch: s.batch,
      status,
      updatedAt: `Nov ${28 - (i % 4)}, 11:${String(10 + (i % 45)).padStart(2, "0")} AM`,
      errorReason:
        status === "Failed"
          ? i % 2 === 0
            ? "Number not registered on WhatsApp"
            : "Temporary carrier timeout"
          : undefined,
    });
  }
  return logs;
}

export function createInitialCampaigns(students: Student[]): Campaign[] {
  return [
    {
      id: "cmp-1024",
      code: "CMP-1024",
      name: "2026 A/L Physics Revision Seminar Alert",
      status: "Completed",
      createdAt: "Nov 29, 2026 • 09:30 AM",
      completedAt: "Nov 29, 2026 • 11:30 AM",
      audienceTags: ["2026 A/L Physics", "Colombo & Gampaha", "Active Students"],
      totalContacts: 4250,
      sentCount: 4250,
      deliveredCount: 4131,
      readCount: 3864,
      repliedCount: 462,
      failedCount: 119,
      templateName: "Seminar Reminder + Zoom Link",
      headerImageLabel: "Physics Seminar Banner.png",
      ctaLabel: "Join Revision Portal",
      messageBody:
        "Hi {{name}} 👋\n\nYour *2026 A/L Physics Full Mechanics Revision* starts tomorrow at 8:00 AM at Colombo Main Hall & Live Stream.\n\nStudent ID: {{studentId}}\nBring your past paper Tute #14!",
      recipients: makeRecipientLogs(students, 0, 48, [
        "Read",
        "Read",
        "Read",
        "Delivered",
        "Read",
        "Sent",
        "Failed",
      ]),
    },
    {
      id: "cmp-1025",
      code: "CMP-1025",
      name: "December Class Fee & Tute Pack Notice",
      status: "Sending",
      createdAt: "Dec 01, 2026 • 04:15 PM",
      audienceTags: ["All 2026 A/L Batches", "Valid WhatsApp Numbers"],
      totalContacts: 12800,
      sentCount: 9420,
      deliveredCount: 8910,
      readCount: 6430,
      repliedCount: 518,
      failedCount: 145,
      templateName: "Monthly Fee & Tute Dispatch",
      headerImageLabel: "December Schedule Card.jpg",
      ctaLabel: "Download Tute PDF",
      messageBody:
        "Hello {{name}} 📚\n\nDecember study packs for *{{batch}}* are now available at all centers & courier dispatch.\n\nReply *DONE* once you collect your pack.",
      recipients: makeRecipientLogs(students, 150, 48, [
        "Read",
        "Delivered",
        "Delivered",
        "Sent",
        "Read",
        "Failed",
      ]),
    },
    {
      id: "cmp-1026",
      code: "CMP-1026",
      name: "2025 O/L Science Model Paper Results",
      status: "Completed",
      createdAt: "Nov 24, 2026 • 02:00 PM",
      completedAt: "Nov 24, 2026 • 03:18 PM",
      audienceTags: ["2025 O/L Science", "Kandy & Kurunegala"],
      totalContacts: 3120,
      sentCount: 3120,
      deliveredCount: 3048,
      readCount: 2890,
      repliedCount: 341,
      failedCount: 72,
      templateName: "Term Test Results Published",
      ctaLabel: "View Rank Sheet",
      messageBody:
        "Congratulations {{name}} 🎉\n\nModel Paper #08 results for *{{batch}}* are live! Check your island rank and detailed marking scheme now.",
      recipients: makeRecipientLogs(students, 340, 48, [
        "Read",
        "Read",
        "Delivered",
        "Read",
        "Failed",
      ]),
    },
    {
      id: "cmp-1027",
      code: "CMP-1027",
      name: "Weekend ICT Practical Lab Schedule",
      status: "Scheduled",
      createdAt: "Dec 01, 2026 • 01:10 PM",
      scheduledFor: "Dec 05, 2026 • 08:30 AM",
      audienceTags: ["ICT Mastery", "All Districts"],
      totalContacts: 2480,
      sentCount: 0,
      deliveredCount: 0,
      readCount: 0,
      repliedCount: 0,
      failedCount: 0,
      templateName: "Lab Timetable Reminder",
      ctaLabel: "Confirm Lab Slot",
      messageBody:
        "Hi {{name}} 💻\n\nReminder: Your *{{batch}}* Python & SQL Practical Session is scheduled for this Saturday at 8:30 AM.\n\nStudent Code: {{studentId}}",
      recipients: makeRecipientLogs(students, 520, 24, ["Sent"]),
    },
  ];
}

export const INITIAL_TEMPLATES: MessageTemplate[] = [
  {
    id: "tpl-1",
    name: "Seminar Reminder + Zoom Link",
    category: "Reminder",
    status: "Approved",
    headerImageLabel: "Physics Seminar Banner.png",
    ctaLabel: "Join Revision Portal",
    usedCount: 14,
    body: "Hi {{name}} 👋\n\nYour *{{batch}}* Revision Seminar starts tomorrow at 8:00 AM.\n\nStudent ID: {{studentId}}\nPlease join 10 minutes early!",
  },
  {
    id: "tpl-2",
    name: "Exam Timetable & Hall Allocation",
    category: "Exam Alert",
    status: "Approved",
    ctaLabel: "View Exam Slip",
    usedCount: 9,
    body: "Dear {{name}} 📝\n\nYour mock exam hall & seat number for *{{batch}}* ({{studentId}}) has been assigned.\n\nTap below to download your admission card.",
  },
  {
    id: "tpl-3",
    name: "Monthly Fee & Tute Dispatch",
    category: "Fee Notice",
    status: "Approved",
    headerImageLabel: "December Schedule Card.jpg",
    ctaLabel: "Download Tute PDF",
    usedCount: 22,
    body: "Hello {{name}} 📚\n\nDecember study packs for *{{batch}}* are ready! Collect from your center or access the digital PDF below.",
  },
  {
    id: "tpl-4",
    name: "Term Test Results Published",
    category: "Results",
    status: "Approved",
    ctaLabel: "Check Your Marks",
    usedCount: 11,
    body: "Great job {{name}} 🎉\n\nYour latest evaluation marks for *{{batch}}* are now live. View your district & island rank online.",
  },
  {
    id: "tpl-5",
    name: "Scholarship Orientation Invite",
    category: "Academic",
    status: "Pending",
    ctaLabel: "Reserve Seat",
    usedCount: 2,
    body: "Hi {{name}} 🌟\n\nYou are invited to our 2027 Orientation Session for *{{batch}}*. Tap below to confirm your attendance.",
  },
];

export function createInitialConversations(students: Student[]): Conversation[] {
  const picks = [students[0], students[1], students[2], students[4], students[7]];
  return [
    {
      id: "conv-1",
      studentId: picks[0].id,
      studentName: picks[0].name,
      studentCode: picks[0].studentCode,
      phone: picks[0].phone,
      batch: picks[0].batch,
      unread: 2,
      lastTime: "4:18 PM",
      messages: [
        {
          id: "m-1",
          sender: "admin",
          text: "Hi Kasun 👋 Your 2026 A/L Physics Revision Seminar starts tomorrow at 8:00 AM.",
          time: "10:15 AM",
          status: "Read",
        },
        {
          id: "m-2",
          sender: "student",
          text: "Thank you sir! Can I also get the Zoom backup link for the afternoon paper class?",
          time: "4:17 PM",
        },
        {
          id: "m-3",
          sender: "student",
          text: "My student ID is STU-00001.",
          time: "4:18 PM",
        },
      ],
    },
    {
      id: "conv-2",
      studentId: picks[1].id,
      studentName: picks[1].name,
      studentCode: picks[1].studentCode,
      phone: picks[1].phone,
      batch: picks[1].batch,
      unread: 0,
      lastTime: "3:40 PM",
      messages: [
        {
          id: "m-4",
          sender: "admin",
          text: "Hello Nethmi 📚 December study packs for 2026 A/L Chemistry are ready.",
          time: "3:35 PM",
          status: "Read",
        },
        {
          id: "m-5",
          sender: "student",
          text: "DONE, collected from Kandy branch today!",
          time: "3:40 PM",
        },
      ],
    },
    {
      id: "conv-3",
      studentId: picks[2].id,
      studentName: picks[2].name,
      studentCode: picks[2].studentCode,
      phone: picks[2].phone,
      batch: picks[2].batch,
      unread: 1,
      lastTime: "2:12 PM",
      messages: [
        {
          id: "m-6",
          sender: "admin",
          text: "Hi Tharindu, your Combined Maths paper discussion recording is uploaded.",
          time: "1:50 PM",
          status: "Delivered",
        },
        {
          id: "m-7",
          sender: "student",
          text: "Sir, please send the PDF answer key as well.",
          time: "2:12 PM",
        },
      ],
    },
    {
      id: "conv-4",
      studentId: picks[3].id,
      studentName: picks[3].name,
      studentCode: picks[3].studentCode,
      phone: picks[3].phone,
      batch: picks[3].batch,
      unread: 0,
      lastTime: "Yesterday",
      messages: [
        {
          id: "m-8",
          sender: "admin",
          text: "Congratulations Dineth 🎉 Model Paper #08 results are live!",
          time: "Yesterday",
          status: "Read",
        },
      ],
    },
  ];
}

export const INITIAL_ACTIVITY_30D: DailyActivityPoint[] = [
  { dateLabel: "Nov 18", day: "18", sent: 420, delivered: 409, read: 360, failed: 11 },
  { dateLabel: "Nov 19", day: "19", sent: 680, delivered: 662, read: 590, failed: 18 },
  { dateLabel: "Nov 20", day: "20", sent: 510, delivered: 497, read: 445, failed: 13 },
  { dateLabel: "Nov 21", day: "21", sent: 1450, delivered: 1412, read: 1280, failed: 38 },
  { dateLabel: "Nov 22", day: "22", sent: 920, delivered: 896, read: 805, failed: 24 },
  { dateLabel: "Nov 23", day: "23", sent: 1180, delivered: 1149, read: 1030, failed: 31 },
  { dateLabel: "Nov 24", day: "24", sent: 3120, delivered: 3048, read: 2890, failed: 72 },
  { dateLabel: "Nov 25", day: "25", sent: 840, delivered: 819, read: 740, failed: 21 },
  { dateLabel: "Nov 26", day: "26", sent: 610, delivered: 595, read: 530, failed: 15 },
  { dateLabel: "Nov 27", day: "27", sent: 1790, delivered: 1742, read: 1590, failed: 48 },
  { dateLabel: "Nov 28", day: "28", sent: 1260, delivered: 1228, read: 1110, failed: 32 },
  { dateLabel: "Nov 29", day: "29", sent: 4250, delivered: 4131, read: 3864, failed: 119 },
  { dateLabel: "Nov 30", day: "30", sent: 1540, delivered: 1502, read: 1340, failed: 38 },
  { dateLabel: "Dec 01", day: "01", sent: 9420, delivered: 8910, read: 6430, failed: 145 },
];
