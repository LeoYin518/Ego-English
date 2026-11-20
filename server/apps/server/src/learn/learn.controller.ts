import { Controller, Get, Post, Body, Param, UseGuards, Req } from '@nestjs/common';
import { LearnService } from './learn.service.js';
import { AuthGuard } from '@libs/shared/auth/auth.guard.js';
import type { Request } from 'express';

@Controller('learn')
export class LearnController {
  constructor(private readonly learnService: LearnService) { }

  @UseGuards(AuthGuard)
  @Post('word/master') // 传入数组，都是单词 id
  saveWordMaster(@Body() { wordIds }: { wordIds: string[] }, @Req() req: Request) {
    const userId = req.user.userId;
    return this.learnService.saveWordMaster(wordIds, userId);
  }

  @UseGuards(AuthGuard)
  @Get('word/:id')
  getWordList(@Param('id') id: string, @Req() req: Request) {
    const userId = req.user.userId;
    return this.learnService.getWordList(id, userId);
  }
}
