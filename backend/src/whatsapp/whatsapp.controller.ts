import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Post,
  Query,
} from '@nestjs/common';
import { WhatsAppService } from './whatsapp.service.js';

@Controller('api/whatsapp')
export class WhatsAppController {
  constructor(private readonly whatsappService: WhatsAppService) {}

  @Get('webhook')
  verifyWebhook(
    @Query('hub.mode') mode?: string,
    @Query('hub.verify_token') token?: string,
    @Query('hub.challenge') challenge?: string,
  ) {
    const expected = process.env.WHATSAPP_VERIFY_TOKEN || 'whatsboost_verify';
    if (mode === 'subscribe' && token === expected) {
      return challenge ?? '';
    }
    throw new ForbiddenException('Invalid webhook verify token');
  }

  @Post('webhook')
  receiveWebhook(@Body() body: Record<string, unknown>) {
    return this.whatsappService.handleWebhookPayload(body);
  }
}
