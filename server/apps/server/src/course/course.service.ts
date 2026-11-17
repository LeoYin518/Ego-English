import { Injectable } from '@nestjs/common';
import { PrismaService, ResponseService } from '@libs/shared';

@Injectable()
export class CourseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly response: ResponseService,
  ) { }

  async findAll() {
    const course = await this.prisma.course.findMany();
    // 转换的原因：不转换前端拿到的数据是 Decimal 为了解决精度问题的特殊格式 (精确到2位)
    const list = course.map(value => ({ ...value, price: Number(value.price).toFixed(2) }));
    return this.response.success(list);
  }
}
