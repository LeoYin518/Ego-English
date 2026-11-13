import type { TokenPayload } from "@en/common/user/index.ts";

declare module 'express' {
    interface Request {
        user: TokenPayload
    }
}