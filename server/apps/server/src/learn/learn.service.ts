import { Injectable } from '@nestjs/common';
import { PrismaService, ResponseService } from '@libs/shared';

@Injectable()
export class LearnService {

  constructor(
    private readonly prisma: PrismaService,
    private readonly response: ResponseService,
  ) { }

  // 读取单词列表，返回 10 个
  async getWordList(id: string, userId: string) {
    // 1. 判断是否购买课程
    const courseRecord = await this.prisma.courseRecord.findFirst({
      where: {
        userId: userId,
        courseId: id,
        isPurchased: true,
      },
      include: {
        course: true
      }
    })
    if (!courseRecord) {
      return this.response.error(null, "非法请求，未购买课程");
    }
    // 2. 根据课程的 value 查询单词(高考、中考...)
    const courseType = courseRecord.course.value;
    const words = await this.prisma.wordBook.findMany({
      where: {
        [courseType]: true,
        // 排除学过的单词
        wordBookRecords: {
          none: {
            userId: userId
          }
        }
      },
      skip: 0,
      take: 10,
      orderBy: {
        frq: "desc" // 按照频率降序排序
      }
    });
    return this.response.success(words);
  }

  // 保存学习过的单词
  async saveWordMaster(wordIds: string[], userId: string) {
    const wordBookRecords = wordIds.map(wordId => ({
      wordId: wordId,
      userId: userId,
      isMaster: true,
    }))
    const result = await this.prisma.$transaction(async (tx) => {
      // 1. 保存学习过的单词
      const createWordBookRecords = await tx.wordBookRecord.createMany({
        data: wordBookRecords
      })
      
      // 2. 更新用户学习单词的数量
      const user = await tx.user.update({
        where: {
          id: userId
        },
        data: {
          wordNumber: {
            increment: wordIds.length // 一般是10条
          }
        }
      })

      return this.response.success({
        wordNumber: user.wordNumber
      });
    })
    return result;
  }

}
