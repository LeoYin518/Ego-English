import { Controller, Get, Query } from '@nestjs/common';
import type { WordQuery } from '@en/common/word/index.js';
import { ResponseService } from '@libs/shared';
import { WordBookService } from './word-book.service.js';

@Controller('word-book')
export class WordBookController {
  constructor(
    private readonly wordBookService: WordBookService,
    private readonly responseServe: ResponseService,
  ) { }

  @Get()
  findAll(@Query() query: WordQuery) {
    return this.wordBookService.findAll(query)
  }

}
