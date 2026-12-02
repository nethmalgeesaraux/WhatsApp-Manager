import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { TemplatesService } from './templates.service.js';

@Controller('api/templates')
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Get()
  findAll() {
    return this.templatesService.findAll();
  }

  @Post()
  create(
    @Body()
    body: {
      name: string;
      category: string;
      body: string;
      headerImageLabel?: string;
      ctaLabel?: string;
    },
  ) {
    return this.templatesService.create(body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.templatesService.remove(id);
  }
}
