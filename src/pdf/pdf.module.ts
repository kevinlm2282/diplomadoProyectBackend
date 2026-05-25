import { Module } from '@nestjs/common';
import { PdfController } from './pdf.controller';
import { PdfService } from './pdf.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cotizaciones } from 'src/cotizaciones/entities/cotizacione.entity';

@Module({
  imports: [
      TypeOrmModule.forFeature([Cotizaciones])
  ],  
  controllers: [PdfController],
  providers: [PdfService],
  exports: [PdfService],
})
export class PdfModule {}