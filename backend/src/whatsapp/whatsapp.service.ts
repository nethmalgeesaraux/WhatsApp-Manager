import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { WorkspaceService } from '../workspace/workspace.service.js';
import { DeliveryStatus, MessageSender } from '../generated/prisma/enums.js';
import { normalizePhoneNumber } from '../common/phone.util.js';

function asText(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number'
    ? String(value)
    : '';
}

export interface WhatsAppSendResult {
  ok: boolean;
  mode: 'CLOUD_API' | 'SANDBOX';
  externalMessageId?: string;
  errorReason?: string;
}

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly workspaceService: WorkspaceService,
  ) {}

  async sendTextMessage(
    toPhone: string,
    text: string,
  ): Promise<WhatsAppSendResult> {
    const cfg = await this.workspaceService.getInternalConfig();
    const token =
      process.env.WHATSAPP_ACCESS_TOKEN?.trim() ||
      cfg.whatsappAccessToken ||
      '';
    const phoneNumberId =
      process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() ||
      cfg.whatsappPhoneNumberId ||
      '';
    const graphVersion =
      process.env.WHATSAPP_GRAPH_API_VERSION?.trim() || 'v21.0';
    const envCloud = Boolean(
      process.env.WHATSAPP_ACCESS_TOKEN?.trim() &&
        process.env.WHATSAPP_PHONE_NUMBER_ID?.trim(),
    );
    const useCloud =
      Boolean(token && phoneNumberId) &&
      (envCloud || cfg.connectionMode === 'CLOUD_API');

    if (useCloud) {
      try {
        const cleanRecipient = toPhone.replace(/\D/g, '');
        const res = await fetch(
          `https://graph.facebook.com/${graphVersion}/${phoneNumberId}/messages`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              messaging_product: 'whatsapp',
              to: cleanRecipient,
              type: 'text',
              text: { body: text },
            }),
          },
        );

        const payload = (await res.json()) as {
          messages?: Array<{ id?: string }>;
          error?: { message?: string };
        };

        if (!res.ok) {
          return {
            ok: false,
            mode: 'CLOUD_API',
            errorReason:
              payload.error?.message || `WhatsApp API HTTP ${res.status}`,
          };
        }

        return {
          ok: true,
          mode: 'CLOUD_API',
          externalMessageId: payload.messages?.[0]?.id,
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Network error';
        this.logger.warn(`WhatsApp Cloud API call failed: ${msg}`);
        return {
          ok: false,
          mode: 'CLOUD_API',
          errorReason: msg,
        };
      }
    }

    return {
      ok: true,
      mode: 'SANDBOX',
      externalMessageId: `sbx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    };
  }

  async handleWebhookPayload(body: Record<string, unknown>) {
    const entries = Array.isArray(body.entry) ? body.entry : [];
    for (const entry of entries) {
      const changes = Array.isArray((entry as Record<string, unknown>).changes)
        ? ((entry as Record<string, unknown>).changes as Array<
            Record<string, unknown>
          >)
        : [];
      for (const change of changes) {
        const value = (change.value ?? {}) as Record<string, unknown>;
        const statuses = Array.isArray(value.statuses)
          ? (value.statuses as Array<Record<string, unknown>>)
          : [];
        const messages = Array.isArray(value.messages)
          ? (value.messages as Array<Record<string, unknown>>)
          : [];

        for (const st of statuses) {
          await this.applyStatusWebhook(st);
        }
        for (const msg of messages) {
          await this.applyIncomingMessage(msg);
        }
      }
    }
    return { received: true };
  }

  private async applyStatusWebhook(st: Record<string, unknown>) {
    const wamid = asText(st.id);
    const statusRaw = asText(st.status).toLowerCase();
    if (!wamid) return;

    let mapped: DeliveryStatus | null = null;
    if (statusRaw === 'sent') mapped = DeliveryStatus.SENT;
    else if (statusRaw === 'delivered') mapped = DeliveryStatus.DELIVERED;
    else if (statusRaw === 'read') mapped = DeliveryStatus.READ;
    else if (statusRaw === 'failed') mapped = DeliveryStatus.FAILED;
    if (!mapped) return;

    const errors = Array.isArray(st.errors)
      ? (st.errors as Array<Record<string, unknown>>)
      : [];
    const errorReason = asText(errors[0]?.title) || undefined;

    await this.prisma.directMessage.updateMany({
      where: { externalMessageId: wamid },
      data: { status: mapped },
    });

    const recipient = await this.prisma.campaignRecipient.findFirst({
      where: { externalMessageId: wamid },
    });
    if (recipient) {
      await this.prisma.campaignRecipient.update({
        where: { id: recipient.id },
        data: {
          status: mapped,
          errorReason: errorReason ?? recipient.errorReason,
          deliveredAt:
            mapped === DeliveryStatus.DELIVERED
              ? new Date()
              : recipient.deliveredAt,
          readAt: mapped === DeliveryStatus.READ ? new Date() : recipient.readAt,
        },
      });
      await this.recomputeCampaignCounters(recipient.campaignId);
    }
  }

  private async applyIncomingMessage(msg: Record<string, unknown>) {
    const from = asText(msg.from);
    const textObj = (msg.text ?? {}) as Record<string, unknown>;
    const text = asText(textObj.body).trim();
    if (!from || !text) return;

    const { formatted } = normalizePhoneNumber(from);
    const student = await this.prisma.student.findUnique({
      where: { phone: formatted },
    });
    if (!student) return;

    await this.prisma.directMessage.create({
      data: {
        studentId: student.id,
        sender: MessageSender.STUDENT,
        text,
        status: DeliveryStatus.DELIVERED,
        isReadByAdmin: false,
        externalMessageId: asText(msg.id) || undefined,
      },
    });

    const latestCampaign = await this.prisma.campaignRecipient.findFirst({
      where: { studentId: student.id },
      orderBy: { updatedAt: 'desc' },
    });
    if (latestCampaign) {
      await this.prisma.campaign.update({
        where: { id: latestCampaign.campaignId },
        data: { repliedCount: { increment: 1 } },
      });
    }
  }

  async recomputeCampaignCounters(campaignId: string) {
    const groups = await this.prisma.campaignRecipient.groupBy({
      by: ['status'],
      where: { campaignId },
      _count: { status: true },
    });

    const counts: Record<DeliveryStatus, number> = {
      QUEUED: 0,
      SENT: 0,
      DELIVERED: 0,
      READ: 0,
      FAILED: 0,
    };
    for (const g of groups) {
      counts[g.status] = g._count.status;
    }

    const sentCount =
      counts.SENT + counts.DELIVERED + counts.READ + counts.FAILED;
    const deliveredCount = counts.DELIVERED + counts.READ;
    const readCount = counts.READ;
    const failedCount = counts.FAILED;
    const allFinished = counts.QUEUED === 0 && sentCount > 0;

    return this.prisma.campaign.update({
      where: { id: campaignId },
      data: {
        sentCount,
        deliveredCount,
        readCount,
        failedCount,
        ...(allFinished
          ? { status: 'COMPLETED', completedAt: new Date() }
          : {}),
      },
    });
  }
}
