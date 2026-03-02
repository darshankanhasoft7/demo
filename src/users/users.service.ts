import { Injectable, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { User } from './user.model';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class UsersService {
    constructor(
        @InjectModel(User) private userModel: typeof User,
        @InjectQueue('user-queues') private userQueue: Queue,
        @Inject(CACHE_MANAGER) private cacheManager: Cache,
    ) { }

    async create(data: CreateUserDto) {
        const hashPassword = await bcrypt.hash(data.password, 10);
        const user = await this.userModel.create({ ...data, password: hashPassword });

        // Add job to queue
        await this.userQueue.add('send-welcome-email', console.log("userId:", user.id, "email:", user.email, "name:", user.name));

        await this.cacheManager.del('users:all');
        return user;
    }

    async findAll() {
        const cacheKey = 'user:all'

        const cachedUsers = await this.cacheManager.get(cacheKey);
        if (cachedUsers) {
            return cachedUsers;
        }

        const users = await this.userModel.findAll();
        await this.cacheManager.set(cacheKey, users, 60);

        return users;
    }

    async findOne(id: number): Promise<User> {

        const cacheKey = `users:${id}`;
        const cachedUser = await this.cacheManager.get<User>(cacheKey);
        if (cachedUser) {
            return cachedUser;
        }

        const user = await this.userModel.findByPk(id);
        if (!user) {
            throw new Error('User not found');
        }
        await this.cacheManager.set(cacheKey, user, 60);
        return user;
    }

    async update(id: number, data: UpdateUserDto) {
        const user = await this.findOne(id);
        const updatedUser = await user.update(data);

        await this.cacheManager.del(`users:${id}`);
        await this.cacheManager.del('users:all');

        return updatedUser;
    }

    async delete(id: number) {
        const user = await this.findOne(id);
        await user.destroy();

        await this.cacheManager.del(`users:${id}`);
        await this.cacheManager.del('users:all');

        return user;
    }
}
