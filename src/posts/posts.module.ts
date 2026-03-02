import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { PostsService } from './posts.service';
import { PostsResolver } from './graphql/post.resolver';
import { Post } from './post.model';
import { User } from '../users/user.model';

@Module({
  imports: [
    SequelizeModule.forFeature([Post, User]),
  ],
  providers: [
    PostsService,
    PostsResolver,
  ],
})
export class PostsModule {}
