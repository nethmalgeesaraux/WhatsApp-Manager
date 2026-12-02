import { Body, Controller, Get, Patch } from '@nestjs/common';
import {
  WorkspaceService,
  type UpdateWorkspaceDto,
} from './workspace.service.js';

@Controller('api/workspace')
export class WorkspaceController {
  constructor(private readonly workspaceService: WorkspaceService) {}

  @Get()
  getConfig() {
    return this.workspaceService.getPublicConfig();
  }

  @Patch()
  updateConfig(@Body() body: UpdateWorkspaceDto) {
    return this.workspaceService.updateConfig(body);
  }
}
