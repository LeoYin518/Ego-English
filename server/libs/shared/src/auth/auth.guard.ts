import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';
import { JwtService } from "@nestjs/jwt";
import type { RefreshTokenPayload } from '@en/common/user/index.js'

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) { }
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const req = context.switchToHttp().getRequest();
    const headers = req.headers;
    if (!headers.authorization) {
      throw new UnauthorizedException("token已过期或无效");
    }
    const token = headers.authorization.split(" ")[1];
    try {
      const decode = this.jwtService.verify<RefreshTokenPayload>(token);
      if (decode.tokenType !== 'access') {
        throw new UnauthorizedException("token已过期或无效");
      }
      req.user = decode;
      return true;
    } catch (error) {
      throw new UnauthorizedException("token已过期或无效");
    }
  }
}
