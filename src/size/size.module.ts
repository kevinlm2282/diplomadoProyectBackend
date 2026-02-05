import { Module } from '@nestjs/common';
import { SizeService } from './size.service';
import { SizeController } from './size.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Size } from './entities/size.entity';
import { Supplier } from 'src/supplier/entities/supplier.entity';

@Module({
  controllers: [SizeController],
  providers: [SizeService],
  exports: [SizeService],
  imports: [TypeOrmModule.forFeature([Size, Supplier])]
})
export class SizeModule {}
