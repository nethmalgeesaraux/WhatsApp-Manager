import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { TemplateStatus } from '../generated/prisma/enums.js';

const DEFAULT_TEMPLATES = [
  {
    name: 'Seminar Reminder + Zoom Link',
    category: 'Reminder',
    status: TemplateStatus.APPROVED,
    headerImageLabel: 'Physics Seminar Banner.png',
    ctaLabel: 'Join Revision Portal',
    body: 'Hi {{name}} 👋\n\nYour *{{batch}}* Revision Seminar starts tomorrow at 8:00 AM.\n\nStudent ID: {{studentId}}\nPlease join 10 minutes early!',
  },
  {
    name: 'Exam Timetable & Hall Allocation',
    category: 'Exam Alert',
    status: TemplateStatus.APPROVED,
    ctaLabel: 'View Exam Slip',
    body: 'Dear {{name}} 📝\n\nYour mock exam hall & seat number for *{{batch}}* ({{studentId}}) has been assigned.\n\nTap below to download your admission card.',
  },
  {
    name: 'Monthly Fee & Tute Dispatch',
    category: 'Fee Notice',
    status: TemplateStatus.APPROVED,
    headerImageLabel: 'December Schedule Card.jpg',
    ctaLabel: 'Download Tute PDF',
    body: 'Hello {{name}} 📚\n\nMonthly study packs for *{{batch}}* are ready! Collect from your center or access the digital PDF below.',
  },
  {
    name: 'Term Test Results Published',
    category: 'Results',
    status: TemplateStatus.APPROVED,
    ctaLabel: 'Check Your Marks',
    body: 'Great job {{name}} 🎉\n\nYour latest evaluation marks for *{{batch}}* are now live. View your district & island rank online.',
  },
  {
    name: 'Scholarship Orientation Invite',
    category: 'Academic',
    status: TemplateStatus.PENDING,
    ctaLabel: 'Reserve Seat',
    body: 'Hi {{name}} 🌟\n\nYou are invited to our Orientation Session for *{{batch}}*. Tap below to confirm your attendance.',
  },
];

@Injectable()
export class TemplatesService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    const count = await this.prisma.messageTemplate.count();
    if (count === 0) {
      await this.prisma.messageTemplate.createMany({
        data: DEFAULT_TEMPLATES,
        skipDuplicates: true,
      });
    }
  }

  findAll() {
    return this.prisma.messageTemplate.findMany({
      orderBy: [{ usedCount: 'desc' }, { createdAt: 'asc' }],
    });
  }

  create(dto: {
    name: string;
    category: string;
    body: string;
    headerImageLabel?: string;
    ctaLabel?: string;
  }) {
    return this.prisma.messageTemplate.create({
      data: {
        name: dto.name.trim(),
        category: dto.category || 'Academic',
        status: TemplateStatus.APPROVED,
        body: dto.body,
        headerImageLabel: dto.headerImageLabel?.trim() || null,
        ctaLabel: dto.ctaLabel?.trim() || null,
      },
    });
  }

  remove(id: string) {
    return this.prisma.messageTemplate.delete({ where: { id } });
  }
}
