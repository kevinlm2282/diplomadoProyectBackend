import { Injectable } from '@nestjs/common';
import { CreateProductCotizacionDto } from './dto/create-product-cotizacion.dto';
import { UpdateProductCotizacionDto } from './dto/update-product-cotizacion.dto';

@Injectable()
export class ProductCotizacionService {
  create(createProductCotizacionDto: CreateProductCotizacionDto) {
    return 'This action adds a new productCotizacion';
  }

  findAll() {
    return `This action returns all productCotizacion`;
  }

  findOne(id: number) {
    return `This action returns a #${id} productCotizacion`;
  }

  update(id: number, updateProductCotizacionDto: UpdateProductCotizacionDto) {
    return `This action updates a #${id} productCotizacion`;
  }

  remove(id: number) {
    return `This action removes a #${id} productCotizacion`;
  }
}
