import { Controller, Get } from '@nestjs/common';
import { MetadataService } from './metadata.service';

@Controller('metadata')
export class MetadataController {
  constructor(private readonly metadataService: MetadataService) {}

  @Get('')
  async getAllMetaData() {
    return await this.metadataService.getAllMetaData();
  }
}
