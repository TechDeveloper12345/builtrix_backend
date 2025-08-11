import { Module } from '@nestjs/common';
import { MetadataService } from './metadata.service';
import { MetadataController } from './metadata.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Metadata } from './entities/metadatum.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Metadata])],
  controllers: [MetadataController],
  providers: [MetadataService],
})
export class MetadataModule {}
