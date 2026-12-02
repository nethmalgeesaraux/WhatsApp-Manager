import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  CampaignsService,
  type CreateCampaignDto,
} from './campaigns.service.js';

@Controller('api/campaigns')
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Get()
  list(@Query('status') status?: string) {
    return this.campaignsService.list(status);
  }

  @Get('export/xlsx')
  async exportAllExcel(@Res() res: Response) {
    const buffer = await this.campaignsService.exportAllExcel();
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="whatsboost-campaign-history-report.xlsx"',
    );
    res.send(buffer);
  }

  @Get(':id')
  getDetail(
    @Param('id') id: string,
    @Query('search') search?: string,
    @Query('recipientStatus') recipientStatus?: string,
  ) {
    return this.campaignsService.getDetail(id, { search, recipientStatus });
  }

  @Post()
  create(@Body() body: CreateCampaignDto) {
    return this.campaignsService.create(body);
  }

  @Post(':id/dispatch-step')
  dispatchStep(
    @Param('id') id: string,
    @Body('batchSize') batchSize?: number,
  ) {
    return this.campaignsService.dispatchBatch(id, batchSize || 250);
  }

  @Get(':id/report')
  async exportReport(@Param('id') id: string, @Res() res: Response) {
    const { filename, csv } = await this.campaignsService.exportCampaignCsv(id);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  }
}
