import { Injectable } from '@nestjs/common';
import * as puppeteer from 'puppeteer';
import * as handlebars from 'handlebars';
import * as fs from 'fs';
import * as path from 'path';
import { Between } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cotizaciones } from 'src/cotizaciones/entities/cotizacione.entity';

export interface FiltrosReporteDto {
  rangeDates: [string, string];
  status: number;
}

const STATUS_LABELS: Record<number, string> = {
  0: 'Cotización',
  1: 'Aceptado',
  2: 'Pendiente',
  3: 'Cancelado',
};

const STATUS_CLASS: Record<number, string> = {
  0: 'status-0',
  1: 'status-1',
  2: 'status-2',
  3: 'status-3',
};

@Injectable()
export class PdfService {
  constructor(
    @InjectRepository(Cotizaciones)
    private readonly cotizacionRepo: Repository<Cotizaciones>,
  ) {}

  private async findCotizacionesByAccount(
    account: any,
    filtros: FiltrosReporteDto,
  ): Promise<any[]> {
    const vals = { ...account };

    const where: any =
      vals.typeAccount === 'SUPPLIER'
        ? { supplier: { id: vals.id } }
        : { client: { id: vals.id } };

    where.status = filtros.status;
    where.createdAt = Between(
      new Date(filtros.rangeDates[0]),
      new Date(filtros.rangeDates[1]),
    );

    const [data] = await this.cotizacionRepo.findAndCount({
      where,
      relations: {
        client: true,
        supplier: true,
        productCotizaciones: {
          product: true,
        },
      },
      order: { createdAt: 'DESC' },
    });

    return data;
  }

  private registrarHelpers(): void {
    handlebars.registerHelper('eq', (a: any, b: any) => a === b);
    handlebars.registerHelper('increment', (v: number) => v + 1);
    handlebars.registerHelper('formatDate', (iso: string) =>
      new Date(iso).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }),
    );
    handlebars.registerHelper('statusClass', (status: number) =>
      STATUS_CLASS[status] ?? 'status-0',
    );
  }

  private compilarTemplate(nombreTemplate: string, datos: object): string {
    this.registrarHelpers();

    const rutaTemplate = path.join(
      process.cwd(),
      'src', 'pdf', 'templates',
      `${nombreTemplate}.hbs`,
    );

    if (!fs.existsSync(rutaTemplate)) {
      throw new Error(`Template no encontrado en: ${rutaTemplate}`);
    }

    const html = fs.readFileSync(rutaTemplate, 'utf8');
    const template = handlebars.compile(html);
    return template(datos);
  }

  private async htmlAPdf(html: string): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
      executablePath: puppeteer.executablePath(),
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });

      const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' },
      });

      return Buffer.from(pdf);
    } finally {
      await browser.close();
    }
  }

  async generarReporteCotizaciones(
    account: any,
    filtros: FiltrosReporteDto,
  ): Promise<Buffer> {

    const cotizaciones = await this.findCotizacionesByAccount(account, filtros);

    if (!cotizaciones.length) {
      throw new Error('No se encontraron cotizaciones con los filtros aplicados.');
    }

    const supplier = cotizaciones[0].supplier;

    const formatFecha = (iso: string) =>
      new Date(iso).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });

    // Una fila por cotización
    const filas = cotizaciones.map((cot, index) => ({
      numero: index + 1,
      cotizacionId: cot.id,
      clienteNombre: cot.client.name,
      clienteApellidos: `${cot.client.last_name_paternal} ${cot.client.last_name_maternal}`,
      clienteDireccion: cot.client.address,
      clienteTelefono: cot.client.phone_number,
      fechaCreacion: formatFecha(cot.createdAt),
      fechaEntrega: cot.dateDelivery ? formatFecha(cot.dateDelivery) : '—',
      totalProductos: cot.productCotizaciones.length,
      statusCotizacion: cot.status,
      statusLabel: STATUS_LABELS[cot.status] ?? 'Desconocido',
      statusClass: STATUS_CLASS[cot.status] ?? 'status-0',
    }));

    // Conteo por estado para el resumen
    const conteoEstados = Object.entries(STATUS_LABELS).map(([key, label]) => ({
      label,
      count: cotizaciones.filter((c) => c.status === Number(key)).length,
      statusClass: STATUS_CLASS[Number(key)],
    }));

    const datos = {
      fechaGeneracion: new Date().toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      filtros: {
        desde: formatFecha(filtros.rangeDates[0]),
        hasta: formatFecha(filtros.rangeDates[1]),
        estadoLabel: STATUS_LABELS[filtros.status] ?? 'Todos',
      },
      supplier: {
        company_name: supplier.company_name,
        nit: supplier.nit,
        address: supplier.address,
      },
      stats: {
        totalCotizaciones: cotizaciones.length,
        conteoEstados,
      },
      filas,
    };

    const html = this.compilarTemplate('reporte', datos);
    return this.htmlAPdf(html);
  }
}