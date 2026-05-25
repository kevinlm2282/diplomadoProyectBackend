import { Module } from '@nestjs/common';
import { MetricsService } from './metrics.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cotizaciones } from 'src/cotizaciones/entities/cotizacione.entity';
import { ProductCotizacion } from 'src/product-cotizacion/entities/product-cotizacion.entity';
import { Supplier } from 'src/supplier/entities/supplier.entity';
import { Product } from 'src/products/entities/product.entity';
import { Client } from 'src/client/entities/client.entity';
import { Kpi } from 'src/kpis/entities/kpi.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Cotizaciones, ProductCotizacion, Client, Supplier, Product, Kpi])
    ],  
    providers: [MetricsService],
    exports: [MetricsService]
})
export class MetricsModule {}
