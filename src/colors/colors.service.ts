import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateColorDto } from './dto/create-color.dto';
import { UpdateColorDto } from './dto/update-color.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Color } from './entities/color.entity';
import { Repository } from 'typeorm';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { Supplier } from 'src/supplier/entities/supplier.entity';
import { S3Service } from 'src/s3/s3.service';

@Injectable()
export class ColorsService {

  constructor(
    @InjectRepository(Color)
    private colorRepository:Repository<Color>,
    @InjectRepository(Supplier)
    private readonly supplierRepository: Repository<Supplier>,
    private readonly s3Service: S3Service
  ){}

  async create(file: Express.Multer.File, createColorDto: CreateColorDto) {

    // Buscar el proveedor
    const supplier = await this.supplierRepository.findOne({
      where: { id: createColorDto.supplierId }
    });

    if (!supplier) {
      throw new NotFoundException('Proveedor no encontrado');
    }

    try {
      // Validar que se envió un archivo
      let imageUrl: string | null = null;
      if (file) {
        // Subir imagen a S3
        imageUrl = await this.s3Service.uploadFile(file);
      }

      // Crear el color
      const colorData:any = {
        name: createColorDto.name,
        image: imageUrl,
        supplier: supplier
      };

      const color = this.colorRepository.create(colorData);
      const savedColor = await this.colorRepository.save(color);

      return {
        success: true,
        message: 'Color creado exitosamente',
        color: savedColor
      };

    } catch (error) {
      throw new BadRequestException(`Error al crear el color: ${error.message}`);
    }
  }

  async findAll(paginationDto: PaginationDto) {
    const page = Math.max(1, Number(paginationDto.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(paginationDto.limit) || 10));
    
    const skip = (page - 1) * limit;
    const [data, total] = await this.colorRepository.findAndCount({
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

  async findColorsBySupplierCode(paginationDto: PaginationDto, supplier_code: number) {
    const page = Math.max(1, Number(paginationDto.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(paginationDto.limit) || 10));
    
    const skip = (page - 1) * limit;
    const [data, total] = await this.colorRepository.findAndCount({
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

  async findOne(id: number) {
    const color = await this.colorRepository.findOne({
      where: { id },
      relations: ['supplier']
    });

    if (!color) {
      throw new NotFoundException(`Color con ID ${id} no encontrado`);
    }

    return color;
  }

  async update(id: number, file: Express.Multer.File, updateColorDto: UpdateColorDto) {
    // Buscar el color existente
    const color = await this.colorRepository.findOne({
      where: { id },
      relations: ['supplier']
    });

    if (!color) {
      throw new NotFoundException(`Color con ID ${id} no encontrado`);
    }

    try {
      // Actualizar nombre si viene en el DTO
      if (updateColorDto.name) {
        color.name = updateColorDto.name;
      }

      // Actualizar proveedor si viene en el DTO
      if (updateColorDto.supplierId) {
        const supplier = await this.supplierRepository.findOne({
          where: { id: updateColorDto.supplierId }
        });

        if (!supplier) {
          throw new NotFoundException('Proveedor no encontrado');
        }

        color.supplier = supplier;
      }

      // Actualizar imagen si se envió un nuevo archivo
      if (file) {
        // Eliminar la imagen anterior de S3 (opcional)
        // if (color.image) {
        //   await this.s3Service.deleteFile(color.image);
        // }

        // Subir nueva imagen a S3
        const newImageUrl = await this.s3Service.uploadFile(file);
        color.image = newImageUrl;
      }

      const updatedColor = await this.colorRepository.save(color);

      return {
        success: true,
        message: 'Color actualizado exitosamente',
        color: updatedColor
      };

    } catch (error) {
      throw new BadRequestException(`Error al actualizar el color: ${error.message}`);
    }
  }

  // Eliminar un color (eliminación lógica)
  async remove(id: number) {
    const color = await this.colorRepository.findOne({
      where: { id }
    });

    if (!color) {
      throw new NotFoundException(`Color con ID ${id} no encontrado`);
    }

    // Si quieres eliminación física:
    await this.colorRepository.remove(color);

    // Opcional: eliminar imagen de S3
    // if (color.image) {
    //   try {
    //     await this.s3Service.deleteFile(color.image);
    //   } catch (error) {
    //     console.error('Error al eliminar imagen de S3:', error);
    //   }
    // }

    return {
      success: true,
      message: 'Color eliminado exitosamente',
      deletedColorId: id
    };
  }

  // Restaurar un color (si implementas soft delete)
  async restore(id: number) {
    const color = await this.colorRepository.findOne({
      where: { id }
    });

    if (!color) {
      throw new NotFoundException(`Color con ID ${id} no encontrado`);
    }

    // Aquí implementarías la lógica de restauración si tienes soft delete
    // Por ejemplo, cambiar un estado de INACTIVO a ACTIVO

    return {
      success: true,
      message: 'Color restaurado exitosamente',
      color: color
    };
  }
}
