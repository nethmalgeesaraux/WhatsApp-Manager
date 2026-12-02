import { BadRequestException, Injectable } from '@nestjs/common';
import * as XLSX from 'xlsx';
import { PrismaService } from '../prisma/prisma.service.js';
import { StudentStatus } from '../generated/prisma/enums.js';
import type { Prisma } from '../generated/prisma/client.js';
import { normalizePhoneNumber } from '../common/phone.util.js';
import { WorkspaceService } from '../workspace/workspace.service.js';

export interface StudentRowInput {
  name: string;
  phone: string;
  batch?: string;
  district?: string;
}

@Injectable()
export class StudentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workspaceService: WorkspaceService,
  ) {}

  private buildWhere(params: {
    search?: string;
    batch?: string;
    status?: string;
  }): Prisma.StudentWhereInput {
    const where: Prisma.StudentWhereInput = {};
    if (params.batch && params.batch !== 'All') {
      where.batch = params.batch;
    }
    if (params.status && params.status !== 'All') {
      const normalized = params.status.toUpperCase().replace('-', '_');
      if (
        normalized === 'VALID' ||
        normalized === 'OPTED_OUT' ||
        normalized === 'INVALID'
      ) {
        where.status = normalized as StudentStatus;
      }
    }

    const q = params.search?.trim();
    if (q) {
      const localDigits = q.replace(/[^\d]/g, '');
      const phoneVariants: string[] = [q];
      if (localDigits.startsWith('0') && localDigits.length >= 3) {
        phoneVariants.push(`+94${localDigits.slice(1)}`);
      }
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { studentCode: { contains: q, mode: 'insensitive' } },
        { district: { contains: q, mode: 'insensitive' } },
        { batch: { contains: q, mode: 'insensitive' } },
        ...phoneVariants.map((variant) => ({
          phone: { contains: variant, mode: 'insensitive' as const },
        })),
      ];
    }

    return where;
  }

  async list(params: {
    search?: string;
    batch?: string;
    status?: string;
    page?: number;
    pageSize?: number;
  }) {
    const page = Math.max(1, Number(params.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(params.pageSize) || 25));
    const where = this.buildWhere(params);

    const [items, total, validCount, optedOutCount, invalidCount, batchGroups] =
      await Promise.all([
        this.prisma.student.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
        this.prisma.student.count({ where }),
        this.prisma.student.count({ where: { status: StudentStatus.VALID } }),
        this.prisma.student.count({
          where: { status: StudentStatus.OPTED_OUT },
        }),
        this.prisma.student.count({ where: { status: StudentStatus.INVALID } }),
        this.prisma.student.groupBy({
          by: ['batch'],
          _count: { batch: true },
          orderBy: { batch: 'asc' },
        }),
      ]);

    const totalAll = validCount + optedOutCount + invalidCount;
    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      stats: {
        total: totalAll,
        valid: validCount,
        optedOut: optedOutCount,
        invalid: invalidCount,
      },
      batches: batchGroups.map((b) => ({
        name: b.batch,
        count: b._count.batch,
      })),
    };
  }

  private async getNextStudentSeq(): Promise<number> {
    const latest = await this.prisma.student.findFirst({
      orderBy: { studentCode: 'desc' },
      select: { studentCode: true },
    });
    if (!latest) return 1;
    const match = latest.studentCode.match(/(\d+)$/);
    return match ? Number(match[1]) + 1 : 1;
  }

  async createOne(dto: StudentRowInput) {
    if (!dto.name?.trim() || !dto.phone?.trim()) {
      throw new BadRequestException('Name and phone are required');
    }
    const cfg = await this.workspaceService.getInternalConfig();
    const { formatted, valid } = normalizePhoneNumber(
      dto.phone,
      cfg.countryPrefix,
    );

    const existing = await this.prisma.student.findUnique({
      where: { phone: formatted },
    });
    if (existing) {
      throw new BadRequestException(
        `Phone number ${formatted} already exists (${existing.studentCode})`,
      );
    }

    const seq = await this.getNextStudentSeq();
    return this.prisma.student.create({
      data: {
        studentCode: `STU-${String(seq).padStart(5, '0')}`,
        name: dto.name.trim(),
        phone: formatted,
        batch: dto.batch?.trim() || 'General Batch',
        district: dto.district?.trim() || 'Colombo',
        status: valid ? StudentStatus.VALID : StudentStatus.INVALID,
      },
    });
  }

  async importRows(
    rows: StudentRowInput[],
    defaultBatch = 'General Batch',
    defaultDistrict = 'Colombo',
  ) {
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new BadRequestException('No rows provided to import');
    }

    const cfg = await this.workspaceService.getInternalConfig();
    const existingRows = await this.prisma.student.findMany({
      select: { phone: true },
    });
    const seenPhones = new Set(existingRows.map((r) => r.phone));

    let seq = await this.getNextStudentSeq();
    let invalid = 0;
    let duplicates = 0;
    const toInsert: Prisma.StudentCreateManyInput[] = [];

    for (const row of rows) {
      const rawName = String(row.name ?? '').trim();
      const { formatted, valid } = normalizePhoneNumber(
        row.phone,
        cfg.countryPrefix,
      );
      if (!rawName || !formatted) {
        invalid++;
        continue;
      }
      if (seenPhones.has(formatted)) {
        duplicates++;
        continue;
      }
      seenPhones.add(formatted);
      if (!valid) invalid++;

      toInsert.push({
        studentCode: `STU-${String(seq).padStart(5, '0')}`,
        name: rawName,
        phone: formatted,
        batch: String(row.batch ?? '').trim() || defaultBatch,
        district: String(row.district ?? '').trim() || defaultDistrict,
        status: valid ? StudentStatus.VALID : StudentStatus.INVALID,
      });
      seq++;
    }

    let added = 0;
    const CHUNK_SIZE = 2000;
    for (let i = 0; i < toInsert.length; i += CHUNK_SIZE) {
      const chunk = toInsert.slice(i, i + CHUNK_SIZE);
      const result = await this.prisma.student.createMany({
        data: chunk,
        skipDuplicates: true,
      });
      added += result.count;
    }

    const totalStudents = await this.prisma.student.count();
    return {
      added,
      duplicates: duplicates + Math.max(0, toInsert.length - added),
      invalid,
      totalStudents,
    };
  }

  async importSpreadsheetFile(
    buffer: Buffer,
    defaultBatch = 'General Batch',
    defaultDistrict = 'Colombo',
  ) {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new BadRequestException('Uploaded spreadsheet has no sheets');
    }

    const sheet = workbook.Sheets[firstSheetName];
    const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: '',
    });

    const mapped: StudentRowInput[] = jsonRows.map((row, idx) => {
      const entries = Object.entries(row);
      const findCol = (needles: string[]) => {
        const hit = entries.find(([key]) =>
          needles.some((needle) => key.toLowerCase().includes(needle)),
        );
        return hit ? String(hit[1]).trim() : '';
      };

      return {
        name: findCol(['name', 'student']) || `Student ${idx + 1}`,
        phone: findCol(['phone', 'mobile', 'whatsapp', 'tel', 'number']),
        batch: findCol(['batch', 'class', 'course']) || defaultBatch,
        district: findCol(['district', 'city', 'branch']) || defaultDistrict,
      };
    });

    return this.importRows(mapped, defaultBatch, defaultDistrict);
  }

  async updateOne(
    id: string,
    dto: Partial<StudentRowInput> & { status?: StudentStatus },
  ) {
    const data: Prisma.StudentUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.batch !== undefined) data.batch = dto.batch.trim();
    if (dto.district !== undefined) data.district = dto.district.trim();
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.phone !== undefined) {
      const cfg = await this.workspaceService.getInternalConfig();
      const { formatted, valid } = normalizePhoneNumber(
        dto.phone,
        cfg.countryPrefix,
      );
      data.phone = formatted;
      if (dto.status === undefined) {
        data.status = valid ? StudentStatus.VALID : StudentStatus.INVALID;
      }
    }
    return this.prisma.student.update({ where: { id }, data });
  }

  removeOne(id: string) {
    return this.prisma.student.delete({ where: { id } });
  }

  async exportCsv(params: { search?: string; batch?: string; status?: string }) {
    const where = this.buildWhere(params);
    const rows = await this.prisma.student.findMany({
      where,
      orderBy: { studentCode: 'asc' },
      take: 25000,
    });

    const headers = [
      'Student ID',
      'Name',
      'Phone',
      'Batch',
      'District',
      'Status',
      'Last Messaged',
    ];
    const lines = rows.map((s) =>
      [
        s.studentCode,
        `"${s.name.replace(/"/g, '""')}"`,
        s.phone,
        `"${s.batch.replace(/"/g, '""')}"`,
        `"${s.district.replace(/"/g, '""')}"`,
        s.status,
        s.lastMessagedAt ? s.lastMessagedAt.toISOString() : 'Never',
      ].join(','),
    );
    return [headers.join(','), ...lines].join('\n');
  }
}
