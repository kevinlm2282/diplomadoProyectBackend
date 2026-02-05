import { Module } from '@nestjs/common';
import { ColorsService } from './colors.service';
import { ColorsController } from './colors.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Color } from './entities/color.entity';
import { Supplier } from 'src/supplier/entities/supplier.entity';
import { S3Module } from 'src/s3/s3.module';

@Module({
  controllers: [ColorsController],
  providers: [ColorsService],
  imports: [TypeOrmModule.forFeature([Color, Supplier]), S3Module]
})
export class ColorsModule {}
