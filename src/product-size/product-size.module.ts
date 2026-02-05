import { Module } from '@nestjs/common';
import { ProductSizeService } from './product-size.service';
import { ProductSizeController } from './product-size.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductSize } from './entities/product-size.entity';

@Module({
  controllers: [ProductSizeController],
  providers: [ProductSizeService],
  // exports: [TypeOrmModule],
  imports: [TypeOrmModule.forFeature([ProductSize])]
  
})
export class ProductSizeModule {}
