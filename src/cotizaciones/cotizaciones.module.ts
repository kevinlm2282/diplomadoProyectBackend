import { Module } from '@nestjs/common';
import { CotizacionesService } from './cotizaciones.service';
import { CotizacionesController } from './cotizaciones.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cotizaciones } from './entities/cotizacione.entity';
import { ProductCotizacion } from 'src/product-cotizacion/entities/product-cotizacion.entity';
import { Client } from 'src/client/entities/client.entity';
import { Supplier } from 'src/supplier/entities/supplier.entity';
import { Product } from 'src/products/entities/product.entity';

@Module({
  imports: [
      TypeOrmModule.forFeature([Cotizaciones, ProductCotizacion, Client, Supplier, Product])
  ],  
  controllers: [CotizacionesController],
  providers: [CotizacionesService],
  exports: [CotizacionesService]
})
export class CotizacionesModule {}
