import { Injectable } from '@nestjs/common';
import { CreatePromptDto } from './dto/create-prompt.dto.js';
import { UpdatePromptDto } from './dto/update-prompt.dto.js';

@Injectable()
export class PromptService {
  findAll() {
    return `This action returns all prompt`;
  }
}
