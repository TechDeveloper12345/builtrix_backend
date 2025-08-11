import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { MetadataModule } from './metadata/metadata.module';
import { MulterModule } from '@nestjs/platform-express';
import { SmartmeterModule } from './smartmeter/smartmeter.module';
import { BreakdownModule } from './breakdown/breakdown.module';
import * as multer from 'multer';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'new_user',
      password: 'root',
      database: 'builtrix_DB',
      autoLoadEntities: true,
      synchronize: true, // create tables automatically in dev
    }),
    MulterModule.register({
      storage: multer.memoryStorage(),
    }),
    UserModule,
    AuthModule,
    MetadataModule,
    SmartmeterModule,
    BreakdownModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
