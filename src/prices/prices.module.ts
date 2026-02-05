import { Module } from '@nestjs/common';
import { PricesService } from './prices.service';
import { PricesController } from './prices.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Price } from './entities/price.entity';

@Module({
  controllers: [PricesController],
  providers: [PricesService],
  exports: [PricesService],
  imports: [TypeOrmModule.forFeature([Price])]
})
export class PricesModule {}
