import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { CronJob } from 'cron';
import { Cotizaciones } from 'src/cotizaciones/entities/cotizacione.entity';
import { Kpi } from 'src/kpis/entities/kpi.entity';
import { ProductCotizacion } from 'src/product-cotizacion/entities/product-cotizacion.entity';
import { Supplier } from 'src/supplier/entities/supplier.entity';
import { Repository } from 'typeorm';


@Injectable()
export class MetricsService implements OnModuleInit {
    private readonly logger = new Logger(MetricsService.name);

    private readonly CRON_JOBS = {
        WEEKLY_METRICS: {
            name: 'weekly-metrics',
            // expression: '0 8 * * *',
            expression: '*/50 * * * * *',
        },
        DAILY_SALES: {
            name: 'daily-sales',
            expression: '0 8 * * *',
        },
        MONTHLY_REPORT: {
            name: 'monthly-report',
            expression: '0 0 1 * *',
        },
    } as const;

    constructor(
        private schedulerRegistry: SchedulerRegistry,
        
        @InjectRepository(Supplier)
        private supplierRepo: Repository<Supplier>,

        @InjectRepository(ProductCotizacion)
        private productCotizacionRepo: Repository<ProductCotizacion>,

        @InjectRepository(Cotizaciones)
        private cotizacionRepo: Repository<Cotizaciones>,        

        @InjectRepository(Kpi)
        private kpiRepo: Repository<Kpi>,    
    ) {}

    onModuleInit() {
        this.registerJob(this.CRON_JOBS.WEEKLY_METRICS.name, this.CRON_JOBS.WEEKLY_METRICS.expression, () => this.weeklyMetrics());
        this.registerJob(this.CRON_JOBS.DAILY_SALES.name, this.CRON_JOBS.DAILY_SALES.expression, () => this.dailySales());
        this.registerJob(this.CRON_JOBS.MONTHLY_REPORT.name, this.CRON_JOBS.MONTHLY_REPORT.expression, () => this.monthlyReport());
    }

    // ─── Registro de jobs ────────────────────────────────────────────

    private registerJob(name: string, expression: string, callback: () => void) {
        const job = new CronJob(expression, () => {
            this.logger.log(`Ejecutando job: ${name}`);
            callback();
        });
        this.schedulerRegistry.addCronJob(name, job);
        job.start();
        this.logger.log(`Job "${name}" registrado → ${expression}`);
    }

    // ─── Lógica de cada métrica ──────────────────────────────────────

    async weeklyMetrics() {
        this.logger.log('Calculando métricas semanales...');
        // await this.calcularTopProductos();
        // await this.calcularVentasPorSupplier();

        const acceptedRates = await this.calculateAcceptedRateBySupplier();
        // this.logger.log(JSON.stringify(acceptedRates, null, 2));
        // return acceptedRates;  
        const claimRates = await this.calculateClaimRateBySupplier();
        // this.logger.log(JSON.stringify(claimRates, null, 2));
        // return claimRates;         
        const cancelRates = await this.calculateCancelRateBySupplier();
        // this.logger.log(JSON.stringify(cancelRates, null, 2));
        // return cancelRates;    

        const fillRates = await this.calculateFillRateBySupplier();
        // this.logger.log(JSON.stringify(fillRates, null, 2));
        await this.saveAcceptedRates(acceptedRates);
        await this.saveFillRates(fillRates);
        await this.saveClaimRates(claimRates);
        await this.saveCancelRates(cancelRates);

        const scores = await this.calculateAllWeightScores();
        this.logger.log(`WeightScores calculados: ${JSON.stringify(scores)}`);
        // return fillRates;
    }

    async dailySales() {
        this.logger.log('Calculando ventas del día...');
        // await this.calcularVentasDiarias();
    }

    async monthlyReport() {
        this.logger.log('Generando reporte mensual...');
        // await this.generarReporteMensual();
    }

// KPI1: Fill Rate
async calculateFillRateBySupplier() {
    // Traemos todos los suppliers primero
    const allSuppliers = await this.supplierRepo.find({
        select: ['id', 'company_name'],
    });

    // Query solo con cotizaciones de status 1
    const result = await this.productCotizacionRepo
        .createQueryBuilder('pc')
        .innerJoin('pc.cotizacion', 'cotizacion')
        .innerJoin('cotizacion.supplier', 'supplier')
        .select('supplier.id', 'supplierId')
        .addSelect('supplier.company_name', 'companyName')
        .addSelect('SUM(pc.amountOrdered)', 'totalOrdered')
        .addSelect('SUM(pc.amountDelivered)', 'totalDelivered')
        .where('pc.amountOrdered IS NOT NULL')
        .andWhere('pc.amountOrdered > 0')
        .andWhere('cotizacion.status = :status', { status: 1 }) // ✅ solo status 1
        .groupBy('supplier.id')
        .addGroupBy('supplier.company_name')
        .getRawMany();

    // Mapeamos los resultados del query para búsqueda rápida
    const resultMap = new Map(result.map((row) => [row.supplierId, row]));

    // Iteramos todos los suppliers para que ninguno quede fuera
    return allSuppliers.map((supplier) => {
        const row = resultMap.get(supplier.id);

        const totalOrdered = Number(row?.totalOrdered) || 0;
        const totalDelivered = Number(row?.totalDelivered) || 0;
        const fillRate = totalOrdered > 0
            ? (totalDelivered / totalOrdered) * 100
            : 0;

        return {
            supplierId: supplier.id,
            companyName: supplier.company_name,
            totalOrdered,
            totalDelivered,
            fillRate: parseFloat(fillRate.toFixed(2)),
            fillRateLabel: `${fillRate.toFixed(2)}%`,
            status: this.getFillRateStatus(fillRate),
        };
    });
}

private getFillRateStatus(fillRate: number): string {
    if (fillRate >= 95) return 'EXCELENTE';
    if (fillRate >= 80) return 'BUENO';
    if (fillRate >= 60) return 'REGULAR';
    return 'CRITICO';
}

// KPI2: ACCEPTED RATE
async calculateAcceptedRateBySupplier() {
    // Traemos todos los suppliers primero
    const allSuppliers = await this.supplierRepo.find({
        select: ['id', 'company_name'],
    });

    const result = await this.cotizacionRepo
        .createQueryBuilder('cotizacion')
        .innerJoin('cotizacion.supplier', 'supplier')
        .select('supplier.id', 'supplierId')
        .addSelect('supplier.company_name', 'companyName')
        // Total de cotizaciones por supplier
        .addSelect('COUNT(cotizacion.id)', 'totalCotizaciones')
        // Solo las aceptadas (status = 1)
        .addSelect(
            'SUM(CASE WHEN cotizacion.status = 1 THEN 1 ELSE 0 END)',
            'totalAceptadas'
        )
        .groupBy('supplier.id')
        .addGroupBy('supplier.company_name')
        .getRawMany();

    const resultMap = new Map(result.map((row) => [row.supplierId, row]));

    return allSuppliers.map((supplier) => {
        const row = resultMap.get(supplier.id);

        const totalCotizaciones = Number(row?.totalCotizaciones) || 0;
        const totalAceptadas = Number(row?.totalAceptadas) || 0;
        const acceptedRate = totalCotizaciones > 0
            ? (totalAceptadas / totalCotizaciones) * 100
            : 0;

        return {
            supplierId: supplier.id,
            companyName: supplier.company_name,
            totalCotizaciones,
            totalAceptadas,
            acceptedRate: parseFloat(acceptedRate.toFixed(2)),
            acceptedRateLabel: `${acceptedRate.toFixed(2)}%`,
            status: this.getAcceptedRateStatus(acceptedRate),
        };
    });
}

private getAcceptedRateStatus(rate: number): string {
    if (rate >= 80) return 'EXCELENTE';
    if (rate >= 60) return 'BUENO';
    if (rate >= 40) return 'REGULAR';
    return 'CRITICO';
}

//KPI3: CLAIM RATE
async calculateClaimRateBySupplier() {
    const allSuppliers = await this.supplierRepo.find({
        select: ['id', 'company_name'],
    });

    const result = await this.cotizacionRepo
        .createQueryBuilder('cotizacion')
        .innerJoin('cotizacion.supplier', 'supplier')
        .select('supplier.id', 'supplierId')
        .addSelect('supplier.company_name', 'companyName')
        // Cotizaciones aceptadas (status = 1)
        .addSelect(
            'SUM(CASE WHEN cotizacion.status = 1 THEN 1 ELSE 0 END)',
            'totalAceptadas'
        )
        // Cotizaciones con reclamo (status = 1 Y claim = true)
        .addSelect(
            'SUM(CASE WHEN cotizacion.status = 1 AND cotizacion.claim = true THEN 1 ELSE 0 END)',
            'totalReclamos'
        )
        .groupBy('supplier.id')
        .addGroupBy('supplier.company_name')
        .getRawMany();

    const resultMap = new Map(result.map((row) => [row.supplierId, row]));

    return allSuppliers.map((supplier) => {
        const row = resultMap.get(supplier.id);

        const totalAceptadas = Number(row?.totalAceptadas) || 0;
        const totalReclamos = Number(row?.totalReclamos) || 0;
        const claimRate = totalAceptadas > 0
            ? (totalReclamos / totalAceptadas) * 100
            : 0;

        return {
            supplierId: supplier.id,
            companyName: supplier.company_name,
            totalAceptadas,
            totalReclamos,
            claimRate: parseFloat(claimRate.toFixed(2)),
            claimRateLabel: `${claimRate.toFixed(2)}%`,
            status: this.getClaimRateStatus(claimRate),
        };
    });
}

private getClaimRateStatus(rate: number): string {
    if (rate === 0)  return 'EXCELENTE';
    if (rate <= 5)   return 'BUENO';
    if (rate <= 15)  return 'REGULAR';
    return 'CRITICO';
}

//KPI4: CANCEL RATE
async calculateCancelRateBySupplier() {
    const allSuppliers = await this.supplierRepo.find({
        select: ['id', 'company_name'],
    });

    const result = await this.cotizacionRepo
        .createQueryBuilder('cotizacion')
        .innerJoin('cotizacion.supplier', 'supplier')
        .select('supplier.id', 'supplierId')
        .addSelect('supplier.company_name', 'companyName')
        // Cotizaciones aceptadas (cualquier status menos 1)
        .addSelect(
            'SUM(CASE WHEN cotizacion.status != 1 THEN 1 ELSE 0 END)',
            'totalAceptadas'
        )
        // Cotizaciones canceladas (status = 3)
        .addSelect(
            'SUM(CASE WHEN cotizacion.status = 3 THEN 1 ELSE 0 END)',
            'totalCanceladas'
        )
        .groupBy('supplier.id')
        .addGroupBy('supplier.company_name')
        .getRawMany();

    const resultMap = new Map(result.map((row) => [row.supplierId, row]));

    return allSuppliers.map((supplier) => {
        const row = resultMap.get(supplier.id);

        const totalAceptadas = Number(row?.totalAceptadas) || 0;
        const totalCanceladas = Number(row?.totalCanceladas) || 0;
        const cancelRate = totalAceptadas > 0
            ? (totalCanceladas / totalAceptadas) * 100
            : 0;

        return {
            supplierId: supplier.id,
            companyName: supplier.company_name,
            totalAceptadas,
            totalCanceladas,
            cancelRate: parseFloat(cancelRate.toFixed(2)),
            cancelRateLabel: `${cancelRate.toFixed(2)}%`,
            status: this.getCancelRateStatus(cancelRate),
        };
    });
}

private getCancelRateStatus(rate: number): string {
    if (rate === 0)  return 'EXCELENTE';
    if (rate <= 10)  return 'BUENO';
    if (rate <= 25)  return 'REGULAR';
    return 'CRITICO';
}
    // ─── Fill Rate por cotización individual de un supplier ──────────

    async calculateFillRateByCotizacion(supplierId: number) {
        const result = await this.productCotizacionRepo
            .createQueryBuilder('pc')
            .innerJoin('pc.cotizacion', 'cotizacion')
            .innerJoin('cotizacion.supplier', 'supplier')
            .select('cotizacion.id', 'cotizacionId')
            .addSelect('cotizacion.dateDelivery', 'dateDelivery')
            .addSelect('SUM(pc.amountOrdered)', 'totalOrdered')
            .addSelect('SUM(pc.amountDelivered)', 'totalDelivered')
            .where('supplier.id = :supplierId', { supplierId })
            .andWhere('pc.amountOrdered IS NOT NULL')
            .andWhere('pc.amountOrdered > 0')
            .groupBy('cotizacion.id')
            .addGroupBy('cotizacion.dateDelivery')
            .orderBy('cotizacion.id', 'DESC')
            .getRawMany();

        return result.map((row) => {
            const totalOrdered = Number(row.totalOrdered) || 0;
            const totalDelivered = Number(row.totalDelivered) || 0;
            const fillRate = totalOrdered > 0
                ? (totalDelivered / totalOrdered) * 100
                : 0;

            return {
                cotizacionId: row.cotizacionId,
                dateDelivery: row.dateDelivery,
                totalOrdered,
                totalDelivered,
                fillRate: parseFloat(fillRate.toFixed(2)),
                fillRateLabel: `${fillRate.toFixed(2)}%`,
                status: this.getFillRateStatus(fillRate),
            };
        });
    }

    // ─── Semáforo de rendimiento ─────────────────────────────────────


    // ─── Helpers ────────────────────────────────────────────────────

    // getActiveJobs() {
    //     const jobs = this.schedulerRegistry.getCronJobs();
    //     const result = [];
    //     jobs.forEach((job, name) => {
    //         result.push({
    //             name,
    //             nextRun: job.nextDate(),
    //             running: job.running,
    //         });
    //     });
    //     return result;
    // }

    // runJobManually(name: string) {
    //     const job = this.schedulerRegistry.getCronJob(name);
    //     if (!job) throw new Error(`Job "${name}" no encontrado`);
    //     job.fireOnTick();
    //     return { message: `Job "${name}" ejecutado manualmente` };
    // }

  async saveFillRates(data: { supplierId: number; fillRate: number }[]) {
    const results:any = [];

    for (const item of data) {
      // Busca el supplier
      const supplier = await this.supplierRepo.findOne({
        where: { id: item.supplierId },
      });

      if (!supplier) {
        console.warn(`Supplier con id ${item.supplierId} no encontrado, se omite.`);
        continue;
      }

      // Busca si ya existe un KPI para ese supplier
      let kpi = await this.kpiRepo.findOne({
        where: { supplier: { id: item.supplierId } },
        relations: ['supplier'],
      });

      if (kpi) {
        // UPDATE — solo actualiza el fillRate
        kpi.fillRate = item.fillRate;
        await this.kpiRepo.save(kpi);
        results.push({ supplierId: item.supplierId, action: 'updated', kpi });
      } else {
        // CREATE — crea un nuevo KPI vinculado al supplier
        const newKpi = this.kpiRepo.create({
          fillRate: item.fillRate,
          supplier: supplier,
        });
        await this.kpiRepo.save(newKpi);
        results.push({ supplierId: item.supplierId, action: 'created', kpi: newKpi });
      }
    }

    return results;
  }    

  async saveAcceptedRates(data: { supplierId: number; acceptedRate: number }[]) {
    const results:any = [];

    for (const item of data) {
      // Busca el supplier
      const supplier = await this.supplierRepo.findOne({
        where: { id: item.supplierId },
      });

      if (!supplier) {
        console.warn(`Supplier con id ${item.supplierId} no encontrado, se omite.`);
        continue;
      }

      // Busca si ya existe un KPI para ese supplier
      let kpi = await this.kpiRepo.findOne({
        where: { supplier: { id: item.supplierId } },
        relations: ['supplier'],
      });

      if (kpi) {
        // UPDATE — solo actualiza el acceptedRate
        kpi.AcceptedRate = item.acceptedRate;
        await this.kpiRepo.save(kpi);
        results.push({ supplierId: item.supplierId, action: 'updated', kpi });
      } else {
        // CREATE — crea un nuevo KPI vinculado al supplier
        const newKpi = this.kpiRepo.create({
          AcceptedRate: item.acceptedRate,
          supplier: supplier,
        });
        await this.kpiRepo.save(newKpi);
        results.push({ supplierId: item.supplierId, action: 'created', kpi: newKpi });
      }
    }

    return results;
  }    

  async saveClaimRates(data: { supplierId: number; claimRate: number }[]) {
    const results:any = [];

    for (const item of data) {
      // Busca el supplier
      const supplier = await this.supplierRepo.findOne({
        where: { id: item.supplierId },
      });

      if (!supplier) {
        console.warn(`Supplier con id ${item.supplierId} no encontrado, se omite.`);
        continue;
      }

      // Busca si ya existe un KPI para ese supplier
      let kpi = await this.kpiRepo.findOne({
        where: { supplier: { id: item.supplierId } },
        relations: ['supplier'],
      });

      if (kpi) {
        // UPDATE — solo actualiza el fillRate
        kpi.ClaimRate = item.claimRate;
        await this.kpiRepo.save(kpi);
        results.push({ supplierId: item.supplierId, action: 'updated', kpi });
      } else {
        // CREATE — crea un nuevo KPI vinculado al supplier
        const newKpi = this.kpiRepo.create({
          ClaimRate: item.claimRate,
          supplier: supplier,
        });
        await this.kpiRepo.save(newKpi);
        results.push({ supplierId: item.supplierId, action: 'created', kpi: newKpi });
      }
    }

    return results;
  }    
  
  async saveCancelRates(data: { supplierId: number; cancelRate: number }[]) {
    const results:any = [];

    for (const item of data) {
      // Busca el supplier
      const supplier = await this.supplierRepo.findOne({
        where: { id: item.supplierId },
      });

      if (!supplier) {
        console.warn(`Supplier con id ${item.supplierId} no encontrado, se omite.`);
        continue;
      }

      // Busca si ya existe un KPI para ese supplier
      let kpi = await this.kpiRepo.findOne({
        where: { supplier: { id: item.supplierId } },
        relations: ['supplier'],
      });

      if (kpi) {
        // UPDATE — solo actualiza el fillRate
        kpi.CancelRate = item.cancelRate;
        await this.kpiRepo.save(kpi);
        results.push({ supplierId: item.supplierId, action: 'updated', kpi });
      } else {
        // CREATE — crea un nuevo KPI vinculado al supplier
        const newKpi = this.kpiRepo.create({
          CancelRate: item.cancelRate,
          supplier: supplier,
        });
        await this.kpiRepo.save(newKpi);
        results.push({ supplierId: item.supplierId, action: 'created', kpi: newKpi });
      }
    }

    return results;
  }      

async calculateAndSaveWeightScore(supplierId: number) {
  const kpi = await this.kpiRepo.findOne({
    where: { supplier: { id: supplierId } },
    relations: ['supplier'],
  });

  if (!kpi) {
    console.warn(`No se encontró KPI para el supplier ${supplierId}`);
    return null;
  }

  // Verificar que todos los KPIs necesarios existen
  const fillRate = Number(kpi.fillRate) ?? 0;
  const acceptedRate = Number(kpi.AcceptedRate) ?? 0;
  const claimRate = Number(kpi.ClaimRate) ?? 0;
  const cancelRate = Number(kpi.CancelRate) ?? 0;

  // RiskScore = 0.35(fillRate) + 0.25(AcceptedRate) + 0.2(100 - ClaimRate) + 0.2(100 - CancelRate)
  const weightScore =
    0.35 * fillRate +
    0.25 * acceptedRate +
    0.2 * (100 - claimRate) +
    0.2 * (100 - cancelRate);

  // Redondear a 2 decimales
  const weightScoreRounded = parseFloat(weightScore.toFixed(2));

  // Update solo el campo weightScore sin tocar los demás
  await this.kpiRepo.update(kpi.id, { weightScore: weightScoreRounded });

  return {
    supplierId,
    weightScore: weightScoreRounded,
    breakdown: {
      fillRateContribution: parseFloat((0.35 * fillRate).toFixed(2)),
      acceptedRateContribution: parseFloat((0.25 * acceptedRate).toFixed(2)),
      claimRateContribution: parseFloat((0.2 * (100 - claimRate)).toFixed(2)),
      cancelRateContribution: parseFloat((0.2 * (100 - cancelRate)).toFixed(2)),
    },
  };
}


async calculateAllWeightScores() {
  const allKpis = await this.kpiRepo.find({ relations: ['supplier'] });

  if (!allKpis.length) {
    console.warn('No hay KPIs registrados');
    return [];
  }

  const results = await Promise.all(
    allKpis.map((kpi) => this.calculateAndSaveWeightScore(kpi.supplier.id))
  );

  return results.filter(Boolean); // filtra los null en caso de error
}



}


