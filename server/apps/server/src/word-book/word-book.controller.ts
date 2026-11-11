import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import type { WordQuery } from '@en/common/word/index.js';
import { ResponseService } from '@libs/shared';
import { WordBookService } from './word-book.service.js';
import { AuthGuard } from '@libs/shared/auth/auth.guard.js';

@Controller('word-book')
export class WordBookController {
  constructor(
    private readonly wordBookService: WordBookService,
    private readonly responseServe: ResponseService,
  ) { }

  @Get()
  @UseGuards(AuthGuard)
  findAll(@Query() query: WordQuery) {
    return this.wordBookService.findAll(query)
  }

}
