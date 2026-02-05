import { Injectable } from '@nestjs/common';
import { CreatePriceDto } from './dto/create-price.dto';
import { UpdatePriceDto } from './dto/update-price.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Price } from './entities/price.entity';
import { Repository } from 'typeorm';
import { PaginationDto } from 'src/common/dto/pagination.dto';

@Injectable()
export class PricesService {

  constructor(
    @InjectRepository(Price)
    private pricesRepository: Repository<Price>
  ){}

  async create(createPriceDto: CreatePriceDto) {
    console.log('el precio registrado es: ', createPriceDto);
    return await this.pricesRepository.save(createPriceDto);
  }

  findAll() {
    return `This action returns all prices`;
  }

  async findPricesBySupplierCode(paginationDto: PaginationDto, supplier_code: number) {
    const page = Math.max(1, Number(paginationDto.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(paginationDto.limit) || 10));
    
    const skip = (page - 1) * limit;
    const [data, total] = await this.pricesRepository.findAndCount({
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

  findOne(id: number) {
    return `This action returns a #${id} price`;
  }

  update(id: number, updatePriceDto: UpdatePriceDto) {
    return `This action updates a #${id} price`;
  }

  remove(id: number) {
    return `This action removes a #${id} price`;
  }
}
