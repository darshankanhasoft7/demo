import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Post } from './post.model';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { User } from '../users/user.model';

@Injectable()
export class PostsService {
    constructor(
        @InjectModel(Post) private postModel: typeof Post,
        @InjectModel(User) private userModel: typeof User,
    ) { }

    async create(createPostDto: CreatePostDto): Promise<Post> {
        const user = await this.userModel.findByPk(createPostDto.userId);
        if (!user) {
            throw new NotFoundException('User not found');
        }

        return this.postModel.create({
            ...createPostDto,
            userId: parseInt(createPostDto.userId.toString()),
        });
    }

    async findAll(): Promise<Post[]> {
        return this.postModel.findAll({
            include: [{
                model: User,
                attributes: ['id', 'name', 'email'],
            }],
        });
    }

    async findOne(id: number): Promise<Post> {
        const post = await this.postModel.findByPk(id, {
            include: [{
                model: User,
                attributes: ['id', 'name', 'email'],
            }],
        });

        if (!post) {
            throw new NotFoundException('Post not found');
        }

        return post;
    }

    async findByUser(userId: number): Promise<Post[]> {
        return this.postModel.findAll({
            where: { userId },
            include: [{
                model: User,
                attributes: ['id', 'name', 'email'],
            }],
        });
    }

    async update(id: number, updatePostDto: UpdatePostDto): Promise<Post> {
        const post = await this.findOne(id);

        if (updatePostDto.userId) {
            const user = await this.userModel.findByPk(updatePostDto.userId);
            if (!user) {
                throw new NotFoundException('User not found');
            }
        }

        const updateData: any = { ...updatePostDto };
        if (updatePostDto.userId) {
            updateData.userId = parseInt(updatePostDto.userId.toString());
        }

        await post.update(updateData);
        return post;
    }

    async remove(id: number): Promise<void> {
        const post = await this.findOne(id);
        await post.destroy();
    }
}
