import { Module } from '@nestjs/common';
import { BreakdownService } from './breakdown.service';
import { BreakdownController } from './breakdown.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnergyData } from './entities/breakdown.entity';
import { SmartMeter } from 'src/smartmeter/entities/smartmeter.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EnergyData, SmartMeter])], // Add your entities here if needed
  controllers: [BreakdownController],
  providers: [BreakdownService],
})
export class BreakdownModule {}
