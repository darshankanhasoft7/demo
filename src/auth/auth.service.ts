import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { User } from '../users/user.model';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        @InjectModel(User) private userModel: typeof User,
        private jwtService: JwtService
    ) { }

    async login(email: string, password: string) {
        const user = await this.userModel.findOne({ where: { email } })
        if (!user) {
            throw new UnauthorizedException('User not found')
        }
        const isPasswordMatch = await bcrypt.compare(password, user.password)
        if (!isPasswordMatch) {
            throw new UnauthorizedException('Invalid credentials')
        }
        const token = this.jwtService.sign({ id: user.id })
        return { accessToken: token, user }
    }
}
