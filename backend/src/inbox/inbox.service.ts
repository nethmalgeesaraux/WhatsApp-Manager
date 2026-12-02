import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { WhatsAppService } from '../whatsapp/whatsapp.service.js';
import { DeliveryStatus, MessageSender } from '../generated/prisma/enums.js';

@Injectable()
export class InboxService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly whatsappService: WhatsAppService,
  ) {}

  async listConversations() {
    const messages = await this.prisma.directMessage.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        student: {
          select: {
            id: true,
            studentCode: true,
            name: true,
            phone: true,
            batch: true,
          },
        },
      },
      take: 1000,
    });

    const grouped = new Map<
      string,
      {
        id: string;
        studentId: string;
        studentName: string;
        studentCode: string;
        phone: string;
        batch: string;
        unread: number;
        lastTime: string;
        lastTimestamp: number;
        messages: Array<{
          id: string;
          sender: 'admin' | 'student';
          text: string;
          time: string;
          status: string;
        }>;
      }
    >();

    for (const msg of messages) {
      const s = msg.student;
      let conv = grouped.get(s.id);
      if (!conv) {
        conv = {
          id: s.id,
          studentId: s.id,
          studentName: s.name,
          studentCode: s.studentCode,
          phone: s.phone,
          batch: s.batch,
          unread: 0,
          lastTime: '',
          lastTimestamp: 0,
          messages: [],
        };
        grouped.set(s.id, conv);
      }

      const timeLabel = msg.createdAt.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      });
      if (msg.sender === MessageSender.STUDENT && !msg.isReadByAdmin) {
        conv.unread++;
      }
      conv.lastTime = timeLabel;
      conv.lastTimestamp = msg.createdAt.getTime();
      conv.messages.push({
        id: msg.id,
        sender: msg.sender === MessageSender.ADMIN ? 'admin' : 'student',
        text: msg.text,
        time: timeLabel,
        status:
          msg.status === DeliveryStatus.READ
            ? 'Read'
            : msg.status === DeliveryStatus.DELIVERED
              ? 'Delivered'
              : msg.status === DeliveryStatus.FAILED
                ? 'Failed'
                : 'Sent',
      });
    }

    return Array.from(grouped.values()).sort(
      (a, b) => b.lastTimestamp - a.lastTimestamp,
    );
  }

  async sendMessage(studentId: string, text: string) {
    if (!text?.trim()) {
      throw new BadRequestException('Message text cannot be empty');
    }
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
    });
    if (!student) {
      throw new NotFoundException('Student not found');
    }

    const sendRes = await this.whatsappService.sendTextMessage(
      student.phone,
      text.trim(),
    );

    const status = sendRes.ok
      ? sendRes.mode === 'CLOUD_API'
        ? DeliveryStatus.SENT
        : DeliveryStatus.DELIVERED
      : DeliveryStatus.FAILED;

    const saved = await this.prisma.directMessage.create({
      data: {
        studentId: student.id,
        sender: MessageSender.ADMIN,
        text: text.trim(),
        status,
        isReadByAdmin: true,
        externalMessageId: sendRes.externalMessageId,
      },
    });

    await this.prisma.student.update({
      where: { id: student.id },
      data: { lastMessagedAt: new Date() },
    });

    return {
      message: saved,
      deliveryMode: sendRes.mode,
      errorReason: sendRes.errorReason,
    };
  }

  async markAsRead(studentId: string) {
    await this.prisma.directMessage.updateMany({
      where: {
        studentId,
        sender: MessageSender.STUDENT,
        isReadByAdmin: false,
      },
      data: { isReadByAdmin: true },
    });
    return { ok: true };
  }
}
