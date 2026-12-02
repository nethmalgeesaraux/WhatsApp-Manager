import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import * as XLSX from 'xlsx';
import { PrismaService } from '../prisma/prisma.service.js';
import { WhatsAppService } from '../whatsapp/whatsapp.service.js';
import {
  CampaignStatus,
  DeliveryStatus,
  StudentStatus,
} from '../generated/prisma/enums.js';
import type { Prisma } from '../generated/prisma/client.js';
import { resolveTemplateVariables } from '../common/phone.util.js';

export interface CreateCampaignDto {
  name: string;
  audienceMode: 'all' | 'batches' | 'custom';
  batches?: string[];
  studentIds?: string[];
  audienceTags?: string[];
  templateName?: string;
  messageBody: string;
  headerImageLabel?: string;
  ctaLabel?: string;
  scheduledFor?: string;
}

@Injectable()
export class CampaignsService implements OnModuleInit, OnModuleDestroy {
  private schedulerTimer: NodeJS.Timeout | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly whatsappService: WhatsAppService,
  ) {}

  onModuleInit() {
    // Check every 30s if any scheduled campaigns are due to start
    this.schedulerTimer = setInterval(() => {
      void this.triggerDueScheduledCampaigns();
    }, 30000);
  }

  onModuleDestroy() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private async triggerDueScheduledCampaigns() {
    const due = await this.prisma.campaign.findMany({
      where: {
        status: CampaignStatus.SCHEDULED,
        scheduledFor: { lte: new Date() },
      },
      select: { id: true },
    });
    for (const cmp of due) {
      await this.prisma.campaign.update({
        where: { id: cmp.id },
        data: { status: CampaignStatus.SENDING },
      });
      await this.dispatchBatch(cmp.id, 100);
    }
  }

  async list(status?: string) {
    const where: Prisma.CampaignWhereInput = {};
    if (status && status !== 'All') {
      const upper = status.toUpperCase();
      if (
        upper === 'COMPLETED' ||
        upper === 'SENDING' ||
        upper === 'SCHEDULED' ||
        upper === 'DRAFT'
      ) {
        where.status = upper as CampaignStatus;
      }
    }

    return this.prisma.campaign.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getDetail(
    id: string,
    opts?: { search?: string; recipientStatus?: string; limit?: number },
  ) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id },
    });
    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    const where: Prisma.CampaignRecipientWhereInput = { campaignId: id };
    if (opts?.recipientStatus && opts.recipientStatus !== 'All') {
      const upper = opts.recipientStatus.toUpperCase();
      if (
        upper === 'QUEUED' ||
        upper === 'SENT' ||
        upper === 'DELIVERED' ||
        upper === 'READ' ||
        upper === 'FAILED'
      ) {
        where.status = upper as DeliveryStatus;
      }
    }

    if (opts?.search?.trim()) {
      const q = opts.search.trim();
      where.student = {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { phone: { contains: q, mode: 'insensitive' } },
          { studentCode: { contains: q, mode: 'insensitive' } },
        ],
      };
    }

    const recipients = await this.prisma.campaignRecipient.findMany({
      where,
      include: {
        student: {
          select: {
            studentCode: true,
            name: true,
            phone: true,
            batch: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: Math.min(200, Math.max(10, opts?.limit ?? 100)),
    });

    return {
      ...campaign,
      recipients: recipients.map((r) => ({
        id: r.id,
        studentCode: r.student.studentCode,
        studentName: r.student.name,
        phone: r.student.phone,
        batch: r.student.batch,
        status: r.status,
        errorReason: r.errorReason ?? undefined,
        updatedAt: r.updatedAt,
      })),
    };
  }

  private async getNextCampaignCode(): Promise<string> {
    const count = await this.prisma.campaign.count();
    return `CMP-${1001 + count}`;
  }

  async create(dto: CreateCampaignDto) {
    if (!dto.name?.trim() || !dto.messageBody?.trim()) {
      throw new BadRequestException(
        'Campaign name and message body are required',
      );
    }

    const studentWhere: Prisma.StudentWhereInput = {
      status: StudentStatus.VALID,
    };
    if (dto.audienceMode === 'batches') {
      if (!dto.batches || dto.batches.length === 0) {
        throw new BadRequestException('Select at least one batch');
      }
      studentWhere.batch = { in: dto.batches };
    } else if (dto.audienceMode === 'custom') {
      if (!dto.studentIds || dto.studentIds.length === 0) {
        throw new BadRequestException('No students selected');
      }
      studentWhere.id = { in: dto.studentIds };
    }

    const targets = await this.prisma.student.findMany({
      where: studentWhere,
      select: { id: true },
    });

    if (targets.length === 0) {
      throw new BadRequestException(
        'No valid WhatsApp student numbers matched the selected audience',
      );
    }

    const scheduledDate = dto.scheduledFor
      ? new Date(dto.scheduledFor)
      : null;
    const isScheduled =
      Boolean(scheduledDate) &&
      !Number.isNaN(scheduledDate!.getTime()) &&
      scheduledDate!.getTime() > Date.now();

    const code = await this.getNextCampaignCode();
    const campaign = await this.prisma.campaign.create({
      data: {
        code,
        name: dto.name.trim(),
        status: isScheduled ? CampaignStatus.SCHEDULED : CampaignStatus.SENDING,
        audienceTags:
          dto.audienceTags && dto.audienceTags.length > 0
            ? dto.audienceTags
            : dto.audienceMode === 'all'
              ? ['All Valid Students']
              : dto.batches ?? ['Custom Selection'],
        templateName: dto.templateName?.trim() || 'Custom Broadcast',
        messageBody: dto.messageBody,
        headerImageLabel: dto.headerImageLabel?.trim() || null,
        ctaLabel: dto.ctaLabel?.trim() || null,
        totalContacts: targets.length,
        scheduledFor: isScheduled ? scheduledDate : null,
      },
    });

    const CHUNK = 2000;
    for (let i = 0; i < targets.length; i += CHUNK) {
      const slice = targets.slice(i, i + CHUNK);
      await this.prisma.campaignRecipient.createMany({
        data: slice.map((s) => ({
          campaignId: campaign.id,
          studentId: s.id,
          status: DeliveryStatus.QUEUED,
        })),
        skipDuplicates: true,
      });
    }

    if (dto.templateName) {
      await this.prisma.messageTemplate.updateMany({
        where: { name: dto.templateName },
        data: { usedCount: { increment: 1 } },
      });
    }

    if (!isScheduled) {
      await this.dispatchBatch(campaign.id, 250);
    }

    return this.getDetail(campaign.id);
  }

  async dispatchBatch(campaignId: string, batchSize = 250) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id: campaignId },
    });
    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    if (campaign.status === CampaignStatus.SCHEDULED) {
      await this.prisma.campaign.update({
        where: { id: campaignId },
        data: { status: CampaignStatus.SENDING },
      });
    }

    const queued = await this.prisma.campaignRecipient.findMany({
      where: { campaignId, status: DeliveryStatus.QUEUED },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            studentCode: true,
            batch: true,
            district: true,
            phone: true,
          },
        },
      },
      take: batchSize,
    });

    for (const rcp of queued) {
      const rendered = resolveTemplateVariables(campaign.messageBody, {
        name: rcp.student.name,
        studentCode: rcp.student.studentCode,
        batch: rcp.student.batch,
        district: rcp.student.district,
      });

      const res = await this.whatsappService.sendTextMessage(
        rcp.student.phone,
        rendered,
      );

      const nextStatus = res.ok
        ? res.mode === 'CLOUD_API'
          ? DeliveryStatus.SENT
          : DeliveryStatus.DELIVERED
        : DeliveryStatus.FAILED;

      await this.prisma.campaignRecipient.update({
        where: { id: rcp.id },
        data: {
          status: nextStatus,
          externalMessageId: res.externalMessageId,
          errorReason: res.errorReason,
          sentAt: new Date(),
          deliveredAt:
            nextStatus === DeliveryStatus.DELIVERED ? new Date() : null,
        },
      });
    }

    if (queued.length > 0) {
      await this.prisma.student.updateMany({
        where: { id: { in: queued.map((q) => q.studentId) } },
        data: { lastMessagedAt: new Date() },
      });
    } else {
      // Promote any SENT -> DELIVERED and DELIVERED -> READ in sandbox mode when advancing
      const deliveredToRead = await this.prisma.campaignRecipient.findMany({
        where: { campaignId, status: DeliveryStatus.DELIVERED },
        select: { id: true },
        take: Math.max(25, Math.ceil(campaign.totalContacts * 0.5)),
      });
      if (deliveredToRead.length > 0) {
        await this.prisma.campaignRecipient.updateMany({
          where: { id: { in: deliveredToRead.map((x) => x.id) } },
          data: { status: DeliveryStatus.READ, readAt: new Date() },
        });
      }
    }

    await this.whatsappService.recomputeCampaignCounters(campaignId);
    return this.getDetail(campaignId);
  }

  async exportCampaignCsv(id: string) {
    const campaign = await this.prisma.campaign.findUnique({ where: { id } });
    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    const recipients = await this.prisma.campaignRecipient.findMany({
      where: { campaignId: id },
      include: {
        student: {
          select: {
            studentCode: true,
            name: true,
            phone: true,
            batch: true,
          },
        },
      },
      orderBy: { student: { studentCode: 'asc' } },
      take: 25000,
    });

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
      '',
      'Student ID,Student Name,Phone,Batch,Delivery Status,Updated At,Failure Reason',
    ];

    const rows = recipients.map((r) =>
      [
        r.student.studentCode,
        `"${r.student.name.replace(/"/g, '""')}"`,
        r.student.phone,
        `"${r.student.batch.replace(/"/g, '""')}"`,
        r.status,
        `"${r.updatedAt.toISOString()}"`,
        `"${(r.errorReason ?? '').replace(/"/g, '""')}"`,
      ].join(','),
    );

    return {
      filename: `${campaign.code.toLowerCase()}-delivery-report.csv`,
      csv: [...summaryLines, ...rows].join('\n'),
    };
  }

  async exportAllExcel(): Promise<Buffer> {
    const campaigns = await this.prisma.campaign.findMany({
      orderBy: { createdAt: 'desc' },
    });

    const rows = campaigns.map((c) => ({
      'Campaign Code': c.code,
      'Campaign Name': c.name,
      Status: c.status,
      'Created At': c.createdAt.toISOString(),
      'Scheduled / Completed':
        c.completedAt?.toISOString() ??
        c.scheduledFor?.toISOString() ??
        'In Progress',
      'Total Audience': c.totalContacts,
      Sent: c.sentCount,
      Delivered: c.deliveredCount,
      Read: c.readCount,
      Replied: c.repliedCount,
      Failed: c.failedCount,
      'Delivery Rate %':
        c.sentCount > 0
          ? Number(((c.deliveredCount / c.sentCount) * 100).toFixed(1))
          : 0,
      'Read Rate %':
        c.deliveredCount > 0
          ? Number(((c.readCount / c.deliveredCount) * 100).toFixed(1))
          : 0,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Campaign Summary');
    return XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' }) as Buffer;
  }
}
