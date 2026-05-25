import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCotizacionDto } from './dto/create-cotizacione.dto';
import { UpdateCotizacionDto } from './dto/update-cotizacione.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Cotizaciones } from './entities/cotizacione.entity';
import { Repository } from 'typeorm';
import { ProductCotizacion } from 'src/product-cotizacion/entities/product-cotizacion.entity';
import { Client } from 'src/client/entities/client.entity';
import { Supplier } from 'src/supplier/entities/supplier.entity';
import { Product } from 'src/products/entities/product.entity';

@Injectable()
export class CotizacionesService {

    constructor(
        @InjectRepository(Cotizaciones)
        private readonly cotizacionRepo: Repository<Cotizaciones>,

        @InjectRepository(ProductCotizacion)
        private readonly productCotizacionRepo: Repository<ProductCotizacion>,

        @InjectRepository(Client)
        private readonly clientRepo: Repository<Client>,

        @InjectRepository(Supplier)
        private readonly supplierRepo: Repository<Supplier>,

        @InjectRepository(Product)
        private readonly productRepo: Repository<Product>,
    ) {}

    async create(createCotizacionDto: CreateCotizacionDto): Promise<Cotizaciones> {
        const { clientId, supplierId, products, ...cotizacionData } = createCotizacionDto;

        // Validar client
        const client = await this.clientRepo.findOne({ where: { id: clientId } });
        if (!client) throw new NotFoundException(`Client #${clientId} not found`);

        // Validar supplier
        const supplier = await this.supplierRepo.findOne({ where: { id: supplierId } });
        if (!supplier) throw new NotFoundException(`Supplier #${supplierId} not found`);

        // Crear cotización
        const cotizacion = this.cotizacionRepo.create({
            ...cotizacionData,
            client,
            supplier,
        });
        const savedCotizacion = await this.cotizacionRepo.save(cotizacion);

        // Crear productos de la cotización (tabla intermedia)
        const productCotizaciones = await Promise.all(
            products.map(async ({ productId, amountOrdered, amountDelivered }) => {
                const product = await this.productRepo.findOne({ where: { id: productId } });
                if (!product) throw new NotFoundException(`Product #${productId} not found`);

                const productCotizacion = this.productCotizacionRepo.create({
                    product,
                    cotizacion: savedCotizacion,
                    amountOrdered,
                    amountDelivered,
                });
                return this.productCotizacionRepo.save(productCotizacion);
            })
        );

        savedCotizacion.productCotizaciones = productCotizaciones;
        return savedCotizacion;
    }

    async findAll(): Promise<Cotizaciones[]> {
        return this.cotizacionRepo.find({
            relations: ['client', 'supplier', 'productCotizaciones', 'productCotizaciones.product'],
        });
    }

    async findCotizacionesByAccount(account:any) {
        console.log('los datos de la cuenta son: ', account);
        // const page = Math.max(1, Number(paginationDto.page) || 1);
        // const limit = Math.min(100, Math.max(1, Number(paginationDto.limit) || 10));
        // const skip = (page - 1) * limit;
        const page = 1;
        const limit = 10;
        const skip = (page - 1) * limit;        

        const vals = {...account}
        // Construir el where dinámicamente según el tipo de cuenta
        const where = vals.typeAccount === 'SUPPLIER'
            ? { supplier: { id: vals.id } }
            : { client: { id: vals.id } };
            
        console.log('la validacion where es: ', where);

        const [data, total] = await this.cotizacionRepo.findAndCount({
            where,
            relations: {
                client: true,
                supplier: true,
                productCotizaciones: {
                    product: {
                        images: true,
                        category: true,
                        colors: true,
                        productSizes: {
                            size: true,
                            prices: true,
                        }
                    }
                }
            },
            order: { id: 'DESC' },
            skip,
            take: limit,
        });

        return {
            data,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
                hasNextPage: page < Math.ceil(total / limit),
                hasPrevPage: page > 1,
            },
        };
    }    


    async findOne(id: number): Promise<Cotizaciones> {
        const cotizacion = await this.cotizacionRepo.findOne({
            where: { id },
            relations: ['client', 'supplier', 'productCotizaciones', 'productCotizaciones.product'],
        });
        if (!cotizacion) throw new NotFoundException(`Cotización #${id} not found`);
        return cotizacion;
    }

    async update(id: number, updateCotizacionDto: UpdateCotizacionDto): Promise<Cotizaciones> {
        const cotizacion = await this.findOne(id);
        const { clientId, supplierId, products, ...cotizacionData } = updateCotizacionDto;

        if (clientId) {
            const client = await this.clientRepo.findOne({ where: { id: clientId } });
            if (!client) throw new NotFoundException(`Client #${clientId} not found`);
            cotizacion.client = client;
        }

        if (supplierId) {
            const supplier = await this.supplierRepo.findOne({ where: { id: supplierId } });
            if (!supplier) throw new NotFoundException(`Supplier #${supplierId} not found`);
            cotizacion.supplier = supplier;
        }

        // Actualizar datos básicos
        Object.assign(cotizacion, cotizacionData);
        await this.cotizacionRepo.save(cotizacion);

        // Si vienen productos, reemplazar los existentes
        if (products && products.length > 0) {
            await this.productCotizacionRepo.delete({ cotizacion: { id } });

            const newProductCotizaciones = await Promise.all(
                products.map(async ({ productId, amountOrdered, amountDelivered }) => {
                    const product = await this.productRepo.findOne({ where: { id: productId } });
                    if (!product) throw new NotFoundException(`Product #${productId} not found`);

                    return this.productCotizacionRepo.save(
                        this.productCotizacionRepo.create({
                            product,
                            cotizacion,
                            amountOrdered,
                            amountDelivered,
                        })
                    );
                })
            );
            cotizacion.productCotizaciones = newProductCotizaciones;
        }

        return this.findOne(id);
    }

    async remove(id: number): Promise<{ message: string }> {
        const cotizacion = await this.findOne(id);
        // Eliminar productos intermedios primero
        await this.productCotizacionRepo.delete({ cotizacion: { id } });
        await this.cotizacionRepo.remove(cotizacion);
        return { message: `Cotización #${id} eliminada correctamente` };
    }

    async sellPending(id: number): Promise<any> {
        const cotizacion = await this.findOne(id);
        const newCotizacion = this.cotizacionRepo.create({
            ...cotizacion,
            status: 2
        })
        await this.cotizacionRepo.save(newCotizacion);
        return { message: `Cotización #${id} vendida correctamente`, cotizacion: newCotizacion };
    }

    async sell(id: number): Promise<any> {
        const cotizacion = await this.findOne(id);
        const newCotizacion = this.cotizacionRepo.create({
            ...cotizacion,
            status: 2
        })
        await this.cotizacionRepo.save(newCotizacion);
        return { message: `Cotización #${id} vendida correctamente`, cotizacion: newCotizacion };
    }

    async updateDelivery(id: number, body: {
        claim?: boolean
        claimText?: string
        productCotizaciones: { id: number; amountDelivered: number }[]
    }) {
        const cotizacion = await this.cotizacionRepo.findOne({ where: { id } })
        if (!cotizacion) throw new NotFoundException(`Cotización #${id} no encontrada`)

        // Actualiza claim
        await this.cotizacionRepo.update(id, {
            claim:     body.claim     ?? cotizacion.claim,
            status: 1
        // claimText: body.claimText ?? cotizacion.claimText,  // descomenta si agregas la columna
        })

        // Actualiza amountDelivered de cada producto
        await Promise.all(
        body.productCotizaciones.map(item =>
            this.productCotizacionRepo.update(item.id, {
            amountDelivered: item.amountDelivered
            })
        )
        )

        return {
        message: `Cotización #${id} actualizada correctamente`,
        data: await this.cotizacionRepo.findOne({ where: { id } })
        }
    }

    async cancelSell(id: number) {
        const cotizacion = await this.cotizacionRepo.findOne({ where: { id } })
        if (!cotizacion) throw new NotFoundException(`Cotización #${id} no encontrada`)

        // Actualiza claim
        await this.cotizacionRepo.update(id, {
            status: 3
        })
        return {
            message: `Cotización #${id} actualizada correctamente`,
            data: await this.cotizacionRepo.findOne({ where: { id } })
        }
    }    

}
