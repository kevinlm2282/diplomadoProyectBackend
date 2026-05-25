import { HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Supplier } from './entities/supplier.entity';
import { Repository } from 'typeorm';
import { PaginationDto } from 'src/common/dto/pagination.dto';

@Injectable()
export class SupplierService {

  constructor(
    @InjectRepository(Supplier)
    private supplierRepository: Repository<Supplier>,
  ){}
  
  async create(createSupplierDto: CreateSupplierDto):Promise<Supplier> {
    const{ company_name, email, password, nit, address, phone, deparment } = createSupplierDto
    if(!company_name || !email || !password || !nit || !address || !phone){
      throw new HttpException(
        {
          message: 'Datos inválidos',
          errors:{
            company_name: !company_name ? 'El nombre es requerido' : null,
            email: !email ? 'El email es requerido' : null,
            password: !password ? 'El contraseña es requerido' : null,
            nit: !nit ? 'El nit es requerido' : null,
            address: !address ? 'La direccion es requerida': null,
            phone: !phone ? 'El Telefono es requerido' : null,
            deparment: !deparment ? 'El departamento es requerido' : null
          },
        },
        HttpStatus.BAD_REQUEST
      )
    }
    const supplier = this.supplierRepository.create(createSupplierDto)
    return await this.supplierRepository.save(supplier);
  }

  async findAll(paginationDto: PaginationDto){
    const page = Math.max(1, Number(paginationDto.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(paginationDto.limit) || 10));
    
    const skip = (page - 1) * limit;
    const [data, total] = await this.supplierRepository.findAndCount({
      relations: {deparment: true, user: true, kpi: true},
      order: { id: 'DESC' },
      skip: skip,
      take: limit
    })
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
    // return await this.supplierRepository.find({relations: {deparment: true}, order: {id: 'DESC'}});
  }

  async findOne(id: number):Promise<Supplier> {
    const supplier = await this.supplierRepository.findOne({
      where: {id},
      relations: {
        deparment: true,
        kpi: true
      }
    })
    if (!supplier) {
      throw new HttpException(`Usuario no encontrado`, HttpStatus.NOT_FOUND)
    }
    return supplier;
  }

  async update(id: number, updateSupplierDto: UpdateSupplierDto): Promise<Supplier> {
    await this.findOne(id);
    await this.supplierRepository.update(id, updateSupplierDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id)
    await this.supplierRepository.restore(id);
  }

    async findByIdWithProducts(id: number) {
    const supplier = await this.supplierRepository.findOne({
      where: { id },
      relations: {
        deparment: true,
        kpi: true,
        products: {
          category: true,
          images: true,
          colors: true,
          productSizes: {
            size: true,
          },
        },
      },
      select: {
        id: true,
        company_name: true,
        email: true,
        nit: true,
        address: true,
        phone: true,
        logo: true,
        company_description: true,
        createdAt: true,
        updatedAt: true,
        deparment: {
          id: true,
          name: true,
        },
        kpi: {
          id: true,
          fillRate: true,
          AcceptedRate: true,
          ClaimRate: true,
          CancelRate: true,
          weightScore: true,
          createdAt: true,
          updatedAt: true,
        },
        products: {
          id: true,
          name: true,
          description: true,
          manufacture_brand: true,
          main_image: true,
          origin: true,
          state: true,
          createdAt: true,
        },
      },
    });

    if (!supplier) {
      throw new NotFoundException(`Supplier con ID ${id} no encontrado`);
    }

    return supplier;
  }
}
