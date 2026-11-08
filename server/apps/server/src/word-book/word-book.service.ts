import { WordQuery } from '@en/common/word/index.js';
import { Prisma } from '@libs/shared/generated/prisma/client.js';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@libs/shared';
import { ResponseService } from '@libs/shared';

@Injectable()
export class WordBookService {

  constructor(private readonly prismaService: PrismaService,
    private readonly responseService: ResponseService
  ) { }

  private toBoolean(value: string | boolean): boolean | undefined {
    return value === "true" ? true : undefined
  }

  async findAll(query: WordQuery) {
    const { page, pageSize, word, ...rest } = query
    let tag = Object.fromEntries(Object.entries(rest).map(([key, value]) => [key, this.toBoolean(value)]))
    const where: Prisma.WordBookWhereInput = {
      word: word ? { contains: word } : undefined,
      ...tag
    }
    const [list, total] = await Promise.all([
      this.prismaService.wordBook.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: +pageSize,
        orderBy: {
          frq: "desc"
        }
      }),
      this.prismaService.wordBook.count({ where })
    ])
    return this.responseService.success({
      list,
      total,
    });
  }
}
