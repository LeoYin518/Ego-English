import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { CourseService } from './course.service.js';
import { AuthGuard } from '@libs/shared/auth/auth.guard.js';
import type { Request } from 'express';

@Controller('course')
export class CourseController {
  constructor(private readonly courseService: CourseService) { }

  @Get('list')
  findAll() {
    return this.courseService.findAll();
  }

  @Get('my')
  @UseGuards(AuthGuard)
  findMy(@Req() req: Request) {
    const user = req.user
    return this.courseService.findMy(user.userId);
  }
}
