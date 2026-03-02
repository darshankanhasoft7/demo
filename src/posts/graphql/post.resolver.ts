import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { PostsService } from '../posts.service';
import { CreatePostDto } from '../dto/create-post.dto';
import { UpdatePostDto } from '../dto/update-post.dto';
import { Post } from './post.type';

@Resolver(() => Post)
export class PostsResolver {
    constructor(private readonly postsService: PostsService) { }

    @Mutation(() => Post)
    createPost(@Args('createPostInput') createPostDto: CreatePostDto) {
        return this.postsService.create(createPostDto);
    }

    @Query(() => [Post], { name: 'posts' })
    findAll() {
        return this.postsService.findAll();
    }

    @Query(() => Post, { name: 'post' })
    findOne(@Args('id', { type: () => Int }) id: number) {
        return this.postsService.findOne(id);
    }

    @Query(() => [Post], { name: 'postsByUser' })
    findByUser(@Args('userId', { type: () => Int }) userId: number) {
        return this.postsService.findByUser(userId);
    }

    @Mutation(() => Post)
    updatePost(
        @Args('id', { type: () => Int }) id: number,
        @Args('updatePostInput') updatePostDto: UpdatePostDto
    ) {
        return this.postsService.update(id, updatePostDto);
    }

    @Mutation(() => Boolean)
    removePost(@Args('id', { type: () => Int }) id: number) {
        this.postsService.remove(id);
        return true;
    }
}
