import { Controller, Get } from '@nestjs/common';
import { BreakdownService } from './breakdown.service';

@Controller('breakdown')
export class BreakdownController {
  constructor(private readonly breakdownService: BreakdownService) {}

  @Get('data')
  async fetchBreakdownData() {
    return await this.breakdownService.fetchBreakdownData();
  }
}
