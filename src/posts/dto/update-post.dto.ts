import { IsString, IsOptional, MinLength } from 'class-validator';

export class UpdatePostDto {
    @IsString()
    @IsOptional()
    @MinLength(3)
    title?: string;

    @IsString()
    @IsOptional()
    @MinLength(10)
    content?: string;

    @IsString()
    @IsOptional()
    userId?: string;
}
