import { Controller, Get, Query } from '@nestjs/common';
import { AnalyticsService } from './analytics.service.js';

@Controller('api/analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  getOverview(@Query('days') days?: string) {
    return this.analyticsService.getOverview(days ? Number(days) : 14);
  }
}
