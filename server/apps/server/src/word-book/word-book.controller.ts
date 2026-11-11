import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import type { WordQuery } from '@en/common/word/index.js';
import { WordBookService } from './word-book.service.js';

@Controller('word-book')
export class WordBookController {
  constructor(
    private readonly wordBookService: WordBookService,
  ) { }

  @Get()
  findAll(@Query() query: WordQuery) {
    return this.wordBookService.findAll(query)
  }

}
