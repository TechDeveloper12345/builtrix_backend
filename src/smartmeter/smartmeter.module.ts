import { Module } from '@nestjs/common';
import { SmartmeterService } from './smartmeter.service';
import { SmartmeterController } from './smartmeter.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SmartMeter } from './entities/smartmeter.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SmartMeter])],
  controllers: [SmartmeterController],
  providers: [SmartmeterService],
})
export class SmartmeterModule {}
