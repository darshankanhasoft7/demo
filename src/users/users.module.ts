import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from './user.model';
import { SequelizeModule } from '@nestjs/sequelize';
import { BullModule } from '@nestjs/bull';

@Module({
  imports: [SequelizeModule.forFeature([User]), BullModule.registerQueue({
    name: 'user-queues',
  })],
  controllers: [UsersController],
  providers: [UsersService]
})
export class UsersModule { }
