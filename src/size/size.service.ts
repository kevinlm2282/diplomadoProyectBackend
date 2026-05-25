import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateSizeDto } from './dto/create-size.dto';
import { UpdateSizeDto } from './dto/update-size.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Size } from './entities/size.entity';
import { Repository } from 'typeorm';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { Supplier } from 'src/supplier/entities/supplier.entity';

@Injectable()
export class SizeService {

  constructor(
    @InjectRepository(Size)
    private sizeRepository: Repository<Size>,
    @InjectRepository(Supplier)
    private supplierRepository: Repository<Supplier>
  ){}

  async create(createSizeDto: CreateSizeDto) {
    console.log('el valor de createSizeDto', createSizeDto);
    // Validar que al menos uno de los campos de medida esté presente
    if (!createSizeDto.width && !createSizeDto.height && !createSizeDto.thickness) {
      throw new BadRequestException('Debe proporcionar al menos una medida (ancho, alto o grosor)');
    }

    // Buscar el proveedor
    const supplier = await this.supplierRepository.findOne({
      where: { id: createSizeDto.supplierId }
    });

    if (!supplier) {
      throw new NotFoundException('Proveedor no encontrado');
    }

    try {
      // Crear la talla
      const sizeData:any = {
        width: createSizeDto.width || null,
        height: createSizeDto.height || null,
        thickness: createSizeDto.thickness || null,
        supplier: supplier
      };

      const size = this.sizeRepository.create(sizeData);
      const savedSize = await this.sizeRepository.save(size);

      return {
        success: true,
        message: 'Talla creada exitosamente',
        size: savedSize
      };

    } catch (error) {
      throw new BadRequestException(`Error al crear la talla: ${error.message}`);
    }
  }

  // Obtener todas las tallas
  async findAll() {
    return await this.sizeRepository.find({
      relations: ['supplier']
    });
  }

  async findSizesBySupplierCode(paginationDto: PaginationDto, supplier_code: number) {
    const page = Math.max(1, Number(paginationDto.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(paginationDto.limit) || 10));
    
    const skip = (page - 1) * limit;
    const [data, total] = await this.sizeRepository.findAndCount({
      where: { supplier: {id:supplier_code} },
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
  }

  // Obtener una talla por ID
  async findOne(id: number) {
    const size = await this.sizeRepository.findOne({
      where: { id },
      relations: ['supplier']
    });

    if (!size) {
      throw new NotFoundException(`Talla con ID ${id} no encontrada`);
    }

    return size;
  }

  // Actualizar una talla
  async update(id: number, updateSizeDto: UpdateSizeDto) {
    // Buscar la talla existente
    const size = await this.sizeRepository.findOne({
      where: { id },
      relations: ['supplier']
    });

    if (!size) {
      throw new NotFoundException(`Talla con ID ${id} no encontrada`);
    }

    try {
      // Actualizar medidas si vienen en el DTO
      if (updateSizeDto.width !== undefined) {
        size.width = updateSizeDto.width;
      }

      if (updateSizeDto.height !== undefined) {
        size.height = updateSizeDto.height;
      }

      if (updateSizeDto.thickness !== undefined) {
        size.thickness = updateSizeDto.thickness;
      }

      // Actualizar proveedor si viene en el DTO
      if (updateSizeDto.supplierId) {
        const supplier = await this.supplierRepository.findOne({
          where: { id: updateSizeDto.supplierId }
        });

        if (!supplier) {
          throw new NotFoundException('Proveedor no encontrado');
        }

        size.supplier = supplier;
      }

      const updatedSize = await this.sizeRepository.save(size);

      return {
        success: true,
        message: 'Talla actualizada exitosamente',
        size: updatedSize
      };

    } catch (error) {
      throw new BadRequestException(`Error al actualizar la talla: ${error.message}`);
    }
  }

  // Eliminar una talla (eliminación física)
  async remove(id: number) {
    const size = await this.sizeRepository.findOne({
      where: { id },
      relations: ['productSizes']
    });

    if (!size) {
      throw new NotFoundException(`Talla con ID ${id} no encontrada`);
    }

    // Verificar si la talla está siendo usada en productos
    if (size.productSizes && size.productSizes.length > 0) {
      throw new BadRequestException(
        `No se puede eliminar la talla porque está asociada a ${size.productSizes.length} producto(s)`
      );
    }

    await this.sizeRepository.remove(size);

    return {
      success: true,
      message: 'Talla eliminada exitosamente',
      deletedSizeId: id
    };
  }

  // Restaurar una talla (si implementas soft delete)
  async restore(id: number) {
    const size = await this.sizeRepository.findOne({
      where: { id }
    });

    if (!size) {
      throw new NotFoundException(`Talla con ID ${id} no encontrada`);
    }

    // Implementar lógica de restauración si tienes soft delete

    return {
      success: true,
      message: 'Talla restaurada exitosamente',
      size: size
    };
  }
}
