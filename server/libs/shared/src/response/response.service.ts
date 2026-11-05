import { Injectable } from '@nestjs/common';
// import { Business } from "@en/common/business";
@Injectable()
export class ResponseService {
    success(data: any) {
        return {
            data,
            code: 200, // Business.SUCCESS.code
            message: "操作成功" // Business.SUCCESS.message,
        }
    }
    error(data = null, message: string, code: number = 500) {
        return {
            data,
            code,
            message: message || "操作失败", // Business.ERROR.message,
        }
    }
}
