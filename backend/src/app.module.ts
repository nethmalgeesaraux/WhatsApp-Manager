import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { WorkspaceModule } from './workspace/workspace.module.js';
import { WhatsAppModule } from './whatsapp/whatsapp.module.js';
import { TemplatesModule } from './templates/templates.module.js';
import { StudentsModule } from './students/students.module.js';
import { CampaignsModule } from './campaigns/campaigns.module.js';
import { InboxModule } from './inbox/inbox.module.js';
import { AnalyticsModule } from './analytics/analytics.module.js';

@Module({
  imports: [
    PrismaModule,
    WorkspaceModule,
    WhatsAppModule,
    TemplatesModule,
    StudentsModule,
    CampaignsModule,
    InboxModule,
    AnalyticsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
