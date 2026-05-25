import { Controller, Post, Body, Res, Header, StreamableFile } from '@nestjs/common';
import { Response } from 'express';
import { PdfService } from './pdf.service';

@Controller('pdf')
export class PdfController {
  constructor(private readonly pdfService: PdfService) {}

//   @Post('reporte')
//   async generarReporte(@Body() datos: any, @Res() res: Response) {
//     console.log('los datos: ', datos);
//     // const pdf = await this.pdfService.generarReporte({
//     //   titulo: 'Reporte de Ventas Q1 2025',
//     //   fecha: new Date().toLocaleDateString('es-ES'),
//     //   estadisticas: [
//     //     { label: 'Total Ventas', valor: '1,240' },
//     //     { label: 'Ingresos Totales', valor: '$84,300' },
//     //     { label: 'Promedio por venta', valor: '$68' },
//     //   ],
//     //   filas: datos.filas ?? [
//     //     { nombre: 'Producto A', ventas: 340, ingresos: '$23,000', estado: 'ok' },
//     //     { nombre: 'Producto B', ventas: 210, ingresos: '$14,700', estado: 'warn' },
//     //     { nombre: 'Producto C', ventas: 90,  ingresos: '$6,300',  estado: 'bad' },
//     //   ],
//     // });

//     // res.setHeader('Content-Type', 'application/pdf');
//     // res.setHeader('Content-Disposition', 'attachment; filename="reporte.pdf"');
//     // res.send(pdf);
//   }

  @Post('reporte')
  async generarReporte(@Body() body: any, @Res() res: Response) {
    const pdf = await this.pdfService.generarReporteCotizaciones(
      body.user,
      body.filters,
    );

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="reporte.pdf"',
      'Content-Length': pdf.length,
    });

    res.end(pdf);
  }
}