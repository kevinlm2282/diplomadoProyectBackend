import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { SizeModule } from 'src/size/size.module';
import { PricesModule } from 'src/prices/prices.module';
import { ProductSize } from 'src/product-size/entities/product-size.entity';
import { Price } from 'src/prices/entities/price.entity';
import { Color } from 'src/colors/entities/color.entity';
import { Size } from 'src/size/entities/size.entity';
import { Supplier } from 'src/supplier/entities/supplier.entity';
import { Category } from 'src/category/entities/category.entity';
import { S3Module } from 'src/s3/s3.module';
import { Image } from 'src/images/entities/image.entity';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService],
  imports: [
    TypeOrmModule.forFeature([
      Product,
      ProductSize,
      Price,
      Color,
      Size,
      Supplier,
      Category,
      Image
    ]), 
    S3Module
  ]
})
export class ProductsModule {}
