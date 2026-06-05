import { PostStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdatePostStatusDto {
  @IsEnum(PostStatus)
  status: PostStatus;
}
