import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { StudentsService, type StudentRowInput } from './students.service.js';
import { StudentStatus } from '../generated/prisma/enums.js';

@Controller('api/students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  list(
    @Query('search') search?: string,
    @Query('batch') batch?: string,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.studentsService.list({
      search,
      batch,
      status,
      page: page ? Number(page) : 1,
      pageSize: pageSize ? Number(pageSize) : 25,
    });
  }

  @Get('export')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="students-export.csv"')
  exportCsv(
    @Query('search') search?: string,
    @Query('batch') batch?: string,
    @Query('status') status?: string,
  ) {
    return this.studentsService.exportCsv({ search, batch, status });
  }

  @Post()
  createOne(@Body() body: StudentRowInput) {
    return this.studentsService.createOne(body);
  }

  @Post('import')
  importJson(
    @Body()
    body: {
      rows: StudentRowInput[];
      defaultBatch?: string;
      defaultDistrict?: string;
    },
  ) {
    return this.studentsService.importRows(
      body.rows,
      body.defaultBatch,
      body.defaultDistrict,
    );
  }

  @Post('import/file')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 25 * 1024 * 1024 },
    }),
  )
  importFile(
    @UploadedFile() file: { buffer: Buffer; originalname?: string } | undefined,
    @Body('defaultBatch') defaultBatch?: string,
    @Body('defaultDistrict') defaultDistrict?: string,
  ) {
    if (!file) {
      throw new BadRequestException('Please upload an .xlsx, .xls, or .csv file');
    }
    return this.studentsService.importSpreadsheetFile(
      file.buffer,
      defaultBatch,
      defaultDistrict,
    );
  }

  @Patch(':id')
  updateOne(
    @Param('id') id: string,
    @Body() body: Partial<StudentRowInput> & { status?: StudentStatus },
  ) {
    return this.studentsService.updateOne(id, body);
  }

  @Delete(':id')
  removeOne(@Param('id') id: string) {
    return this.studentsService.removeOne(id);
  }
}
