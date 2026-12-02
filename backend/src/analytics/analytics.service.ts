import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CampaignStatus, StudentStatus } from '../generated/prisma/enums.js';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(days = 14) {
    const safeDays = Math.min(30, Math.max(7, Number(days) || 14));

    const [
      totalStudents,
      validStudents,
      optedOutStudents,
      invalidStudents,
      campaigns,
      directMessageCount,
    ] = await Promise.all([
      this.prisma.student.count(),
      this.prisma.student.count({ where: { status: StudentStatus.VALID } }),
      this.prisma.student.count({ where: { status: StudentStatus.OPTED_OUT } }),
      this.prisma.student.count({ where: { status: StudentStatus.INVALID } }),
      this.prisma.campaign.findMany({
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.directMessage.count(),
    ]);

    const totalSent = campaigns.reduce((s, c) => s + c.sentCount, 0);
    const totalDelivered = campaigns.reduce((s, c) => s + c.deliveredCount, 0);
    const totalRead = campaigns.reduce((s, c) => s + c.readCount, 0);
    const totalReplied = campaigns.reduce((s, c) => s + c.repliedCount, 0);
    const totalFailed = campaigns.reduce((s, c) => s + c.failedCount, 0);

    const deliveryRate =
      totalSent > 0 ? Number(((totalDelivered / totalSent) * 100).toFixed(1)) : 0;
    const readRate =
      totalDelivered > 0
        ? Number(((totalRead / totalDelivered) * 100).toFixed(1))
        : 0;
    const successRate =
      totalSent > 0
        ? Number((((totalSent - totalFailed) / totalSent) * 100).toFixed(1))
        : 100;

    // Build daily activity series for last `safeDays` days from real Campaign timestamps
    const today = new Date();
    const bucketMap = new Map<
      string,
      {
        dateLabel: string;
        day: string;
        sent: number;
        delivered: number;
        read: number;
        failed: number;
      }
    >();

    for (let offset = safeDays - 1; offset >= 0; offset--) {
      const d = new Date(today);
      d.setDate(today.getDate() - offset);
      const isoKey = d.toISOString().slice(0, 10);
      bucketMap.set(isoKey, {
        dateLabel: d.toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
        }),
        day: String(d.getDate()).padStart(2, '0'),
        sent: 0,
        delivered: 0,
        read: 0,
        failed: 0,
      });
    }

    for (const c of campaigns) {
      const key = c.createdAt.toISOString().slice(0, 10);
      const bucket = bucketMap.get(key);
      if (bucket) {
        bucket.sent += c.sentCount;
        bucket.delivered += c.deliveredCount;
        bucket.read += c.readCount;
        bucket.failed += c.failedCount;
      }
    }

    return {
      totalStudents,
      validStudents,
      optedOutStudents,
      invalidStudents,
      totalCampaigns: campaigns.length,
      sendingCampaigns: campaigns.filter(
        (c) => c.status === CampaignStatus.SENDING,
      ).length,
      scheduledCampaigns: campaigns.filter(
        (c) => c.status === CampaignStatus.SCHEDULED,
      ).length,
      directMessageCount,
      totalSent,
      totalDelivered,
      totalRead,
      totalReplied,
      totalFailed,
      deliveryRate,
      readRate,
      successRate,
      activitySeries: Array.from(bucketMap.values()),
    };
  }
}
