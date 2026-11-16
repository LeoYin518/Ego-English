import { PartialType } from '@nestjs/mapped-types';
import { CreatePromptDto } from './create-prompt.dto.js';

export class UpdatePromptDto extends PartialType(CreatePromptDto) {}
