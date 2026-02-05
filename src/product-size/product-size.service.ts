import { Injectable } from '@nestjs/common';
import { CreateProductSizeDto } from './dto/create-product-size.dto';
import { UpdateProductSizeDto } from './dto/update-product-size.dto';

@Injectable()
export class ProductSizeService {
  create(createProductSizeDto: CreateProductSizeDto) {
    return 'This action adds a new productSize';
  }

  findAll() {
    return `This action returns all productSize`;
  }

  findOne(id: number) {
    return `This action returns a #${id} productSize`;
  }

  update(id: number, updateProductSizeDto: UpdateProductSizeDto) {
    return `This action updates a #${id} productSize`;
  }

  remove(id: number) {
    return `This action removes a #${id} productSize`;
  }
}
