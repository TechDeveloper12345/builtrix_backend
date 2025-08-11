import { IsOptional } from 'class-validator';

export class SmartMeterDTO {
  /*  @IsOptional()
  page: number = 1;

  @IsOptional()
  limit: number = 10;

  @IsOptional()
  skip: number = 10; */
  @IsOptional()
  year: number;

  @IsOptional()
  month: number;

  @IsOptional()
  date: number;

  @IsOptional()
  cpe: string;
}
