import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

export interface UpdateWorkspaceDto {
  instituteName?: string;
  connectedPhone?: string;
  whatsappConnected?: boolean;
  connectionMode?: string;
  whatsappPhoneNumberId?: string | null;
  whatsappAccessToken?: string | null;
  countryPrefix?: string;
  rateLimitPerMinute?: number;
}

@Injectable()
export class WorkspaceService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.ensureDefaultConfig();
  }

  private envCloudCredentials() {
    const token = process.env.WHATSAPP_ACCESS_TOKEN?.trim() || '';
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() || '';
    return {
      token,
      phoneNumberId,
      ready: Boolean(token && phoneNumberId),
    };
  }

  async ensureDefaultConfig() {
    const env = this.envCloudCredentials();
    const existing = await this.prisma.workspaceConfig.findUnique({
      where: { id: 'default' },
    });
    if (!existing) {
      return this.prisma.workspaceConfig.create({
        data: {
          id: 'default',
          instituteName: 'EduPulse Academy',
          connectedPhone: '+94 77 450 2026',
          whatsappConnected: env.ready,
          connectionMode: env.ready ? 'CLOUD_API' : 'SANDBOX',
          whatsappPhoneNumberId: env.phoneNumberId || null,
        },
      });
    }

    if (
      env.ready &&
      (!existing.whatsappConnected ||
        existing.connectionMode !== 'CLOUD_API' ||
        existing.whatsappPhoneNumberId !== env.phoneNumberId)
    ) {
      return this.prisma.workspaceConfig.update({
        where: { id: 'default' },
        data: {
          whatsappConnected: true,
          connectionMode: 'CLOUD_API',
          whatsappPhoneNumberId: env.phoneNumberId,
        },
      });
    }

    return existing;
  }

  async getPublicConfig() {
    const cfg = await this.ensureDefaultConfig();
    return {
      id: cfg.id,
      instituteName: cfg.instituteName,
      connectedPhone: cfg.connectedPhone,
      whatsappConnected: cfg.whatsappConnected,
      connectionMode: cfg.connectionMode,
      whatsappPhoneNumberId: cfg.whatsappPhoneNumberId ?? '',
      hasAccessToken: Boolean(
        cfg.whatsappAccessToken || process.env.WHATSAPP_ACCESS_TOKEN,
      ),
      countryPrefix: cfg.countryPrefix,
      rateLimitPerMinute: cfg.rateLimitPerMinute,
      updatedAt: cfg.updatedAt,
    };
  }

  async getInternalConfig() {
    return this.ensureDefaultConfig();
  }

  async updateConfig(dto: UpdateWorkspaceDto) {
    await this.ensureDefaultConfig();
    const data: Record<string, unknown> = {};
    if (dto.instituteName !== undefined) data.instituteName = dto.instituteName;
    if (dto.connectedPhone !== undefined) {
      data.connectedPhone = dto.connectedPhone;
    }
    if (dto.whatsappConnected !== undefined) {
      data.whatsappConnected = dto.whatsappConnected;
    }
    if (dto.connectionMode !== undefined) {
      data.connectionMode = dto.connectionMode;
    }
    if (dto.whatsappPhoneNumberId !== undefined) {
      data.whatsappPhoneNumberId = dto.whatsappPhoneNumberId || null;
    }
    if (dto.whatsappAccessToken !== undefined && dto.whatsappAccessToken !== '') {
      data.whatsappAccessToken = dto.whatsappAccessToken;
    }
    if (dto.countryPrefix !== undefined) data.countryPrefix = dto.countryPrefix;
    if (dto.rateLimitPerMinute !== undefined) {
      data.rateLimitPerMinute = Number(dto.rateLimitPerMinute) || 60;
    }

    await this.prisma.workspaceConfig.update({
      where: { id: 'default' },
      data,
    });
    return this.getPublicConfig();
  }
}
