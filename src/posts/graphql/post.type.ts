import { ObjectType, Field, Int } from '@nestjs/graphql';


@ObjectType()
export class UserType {
    @Field(() => Int)
    id: number;

    @Field()
    name: string;

    @Field()
    email: string;
}

@ObjectType()
export class Post {
    @Field(() => Int)
    id: number;

    @Field()
    title: string;

    @Field()
    content: string;

    @Field(() => Int)
    userId: number;

    @Field(() => UserType, { nullable: true })
    user?: UserType;
}