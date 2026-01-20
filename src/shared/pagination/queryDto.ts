import { Type } from 'class-transformer';
import { IsNumber, IsPositive } from 'class-validator';

export class QueryDto {
  @Type(() => Number)
  @IsPositive()
  page: number = 1;

  @Type(() => Number)
  @IsPositive()
  limit: number = 10;
}
