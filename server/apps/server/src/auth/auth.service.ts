import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TokenPayload, Token, RefreshTokenPayload } from '@en/common/user/index.js'

@Injectable()
export class AuthService {
    constructor(private readonly jwtService: JwtService) { }
    generateToken(payload: TokenPayload): Token {
        return {
            //访问令牌
            accessToken: this.jwtService.sign<RefreshTokenPayload>({ ...payload, tokenType: 'access' }),
            //刷新令牌通常时间会长一点
            refreshToken: this.jwtService.sign<RefreshTokenPayload>({ ...payload, tokenType: 'refresh' }, { expiresIn: '7d' }),
        }
    }
}