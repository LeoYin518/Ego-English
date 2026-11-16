import { Controller, Get } from '@nestjs/common';
import { PromptService } from './prompt.service.js';
import { ResponseService } from '@libs/shared';
import { chatMode } from './prompt.mode.js';

@Controller('prompt')
export class PromptController {
  constructor(private readonly promptService: PromptService,
    private readonly responseService: ResponseService
  ) { }

  @Get('list')
  promptList() {
    return this.responseService.success(chatMode.map(item => ({
      id: item.id,
      label: item.label,
      role: item.role
    })));
  }
}
