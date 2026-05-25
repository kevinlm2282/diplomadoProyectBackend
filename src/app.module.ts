import { Module } from '@nestjs/common';
// import { AppController } from './app.controller';
// import { AppService } from './app.service';
import { SupplierModule } from './supplier/supplier.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeparmentsModule } from './deparments/deparments.module';
import { APP_INTERCEPTOR } from '@nestjs/core';
import {
  LoggingInterceptor,
  TimeoutInterceptor,
  ErrorsInterceptor,
  TransformInterceptor,
} from './common/interceptors';
import { CategoryModule } from './category/category.module';
import { ProductsModule } from './products/products.module';
import { ColorsModule } from './colors/colors.module';
import { SizeModule } from './size/size.module';
import { PricesModule } from './prices/prices.module';
import { ProductSizeModule } from './product-size/product-size.module';
import { UserModule } from './user/user.module';
// import { ClientResolver } from './client/client.resolver';
import { ClientModule } from './client/client.module';
import { ImagesModule } from './images/images.module';
import { ChatModule } from './chat/chat.module';
import { S3Module } from './s3/s3.module';
import { ConfigModule } from '@nestjs/config';
import { CotizacionesModule } from './cotizaciones/cotizaciones.module';
import { RatingsModule } from './ratings/ratings.module';
import { ProductCotizacionModule } from './product-cotizacion/product-cotizacion.module';
import { ScheduleModule } from '@nestjs/schedule';
import { MetricsModule } from './metrics/metrics.module';
import { KpisModule } from './kpis/kpis.module';
import { PdfModule } from './pdf/pdf.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Hace que las variables de entorno estén disponibles globalmente
      envFilePath: '.env',
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'root',
      database: 'proyect',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true,
      logging: true
    }),
    SupplierModule,
    DeparmentsModule,
    CategoryModule,
    ProductsModule,
    ColorsModule,
    SizeModule,
    PricesModule,
    ProductSizeModule,
    UserModule,
    ClientModule,
    ImagesModule,
    ChatModule,
    S3Module,
    CotizacionesModule,
    RatingsModule,
    ProductCotizacionModule,
    MetricsModule,
    KpisModule,
    PdfModule
  ],
  // controllers: [AppController],
  // providers: [AppService],
  providers: [
      {
        provide: APP_INTERCEPTOR,
        useClass: LoggingInterceptor,
      },
      {
        provide: APP_INTERCEPTOR,
        useValue: new TimeoutInterceptor(5000),
      },
      {
        provide: APP_INTERCEPTOR,
        useClass: ErrorsInterceptor,
      },
      {
        provide: APP_INTERCEPTOR,
        useClass: TransformInterceptor,
      },
      // ClientResolver,
  ]
})
export class AppModule {}
