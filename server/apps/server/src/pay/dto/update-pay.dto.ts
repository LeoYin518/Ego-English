import { PartialType } from '@nestjs/mapped-types';
import { CreatePayDto } from './create-pay.dto.js';

export class UpdatePayDto extends PartialType(CreatePayDto) {}
