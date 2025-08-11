import { Controller, Get, Query } from '@nestjs/common';
import { SmartmeterService } from './smartmeter.service';
import { SmartMeterDTO } from './dto/smart-meter.dto';

@Controller('smartmeter')
export class SmartmeterController {
  constructor(private readonly smartmeterService: SmartmeterService) {}

  @Get('energy-consumption')
  async getAllSmartMeter(@Query() smartMeterDTO: SmartMeterDTO) {
    return await this.smartmeterService.getTotalEnergyConsumptionMostRecentYear(
      smartMeterDTO,
    );
  }

  @Get('consumption')
  async getEnergyConsumptionByDate(@Query() smartMeterDTO: SmartMeterDTO) {
    const { month, year, date: day } = smartMeterDTO;
    return await this.smartmeterService.getEnergyConsumptionByIntervals({
      month,
      year,
      day,
    });
  }
}
