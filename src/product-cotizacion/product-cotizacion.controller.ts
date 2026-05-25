import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ProductCotizacionService } from './product-cotizacion.service';
import { CreateProductCotizacionDto } from './dto/create-product-cotizacion.dto';
import { UpdateProductCotizacionDto } from './dto/update-product-cotizacion.dto';

@Controller('product-cotizacion')
export class ProductCotizacionController {
  constructor(private readonly productCotizacionService: ProductCotizacionService) {}

  @Post()
  create(@Body() createProductCotizacionDto: CreateProductCotizacionDto) {
    return this.productCotizacionService.create(createProductCotizacionDto);
  }

  @Get()
  findAll() {
    return this.productCotizacionService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productCotizacionService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProductCotizacionDto: UpdateProductCotizacionDto) {
    return this.productCotizacionService.update(+id, updateProductCotizacionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productCotizacionService.remove(+id);
  }
}
