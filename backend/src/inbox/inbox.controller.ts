import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { InboxService } from './inbox.service.js';

@Controller('api/inbox')
export class InboxController {
  constructor(private readonly inboxService: InboxService) {}

  @Get('conversations')
  listConversations() {
    return this.inboxService.listConversations();
  }

  @Post('send')
  sendMessage(@Body() body: { studentId: string; text: string }) {
    return this.inboxService.sendMessage(body.studentId, body.text);
  }

  @Post('conversations/:studentId/read')
  markAsRead(@Param('studentId') studentId: string) {
    return this.inboxService.markAsRead(studentId);
  }
}
