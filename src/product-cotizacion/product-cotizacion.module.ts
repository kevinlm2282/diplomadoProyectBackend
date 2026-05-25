import { Module } from '@nestjs/common';
import { ProductCotizacionService } from './product-cotizacion.service';
import { ProductCotizacionController } from './product-cotizacion.controller';

@Module({
  controllers: [ProductCotizacionController],
  providers: [ProductCotizacionService],
})
export class ProductCotizacionModule {}
