/* eslint-disable @typescript-eslint/no-unsafe-call */
import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Metadata } from './entities/metadatum.entity';

@Injectable()
export class MetadataService {
  constructor(
    @InjectRepository(Metadata)
    private readonly metadataRepo: Repository<Metadata>,
  ) {}

  async getAllMetaData() {
  const data = await this.metadataRepo
    .createQueryBuilder('metadata')
    .innerJoin(
      'smart_meter', // table name of SmartMeter entity
      'smartmeter',
      'metadata.cpe = smartmeter.cpe'
    )
    .select('metadata.id', 'buildingId')
    .addSelect('metadata.name', 'buildingName')
    .addSelect('metadata.cpe', 'cpe')
    .addSelect('metadata.lat', 'lat')
    .addSelect('metadata.lon', 'lon')
    .addSelect('metadata.totalarea', 'totalArea')
    .addSelect('metadata.fulladdress', 'fullAddress')
    .addSelect('SUM(smartmeter.active_energy)', 'totalUsage')
    .groupBy('metadata.id')
    .addGroupBy('metadata.name')
    .addGroupBy('metadata.cpe')
    .addGroupBy('metadata.lat')
    .addGroupBy('metadata.lon')
    .addGroupBy('metadata.totalarea')
    .addGroupBy('metadata.fulladdress')
    .getRawMany();

  return {
    statusCode: HttpStatus.OK,
    data,
  };

}

}
