import { IsOptional } from 'class-validator';

export class QueryMediaDto {
  @IsOptional()
  page?: number = 1;

  @IsOptional()
  pageSize?: number = 20;
}
