import { PartialType } from '@nestjs/mapped-types';
import { CreateSmartmeterDto } from './create-smartmeter.dto';

export class UpdateSmartmeterDto extends PartialType(CreateSmartmeterDto) {}
