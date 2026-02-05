import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseInterceptors, UploadedFile, UploadedFiles } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { FileFieldsInterceptor, FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @UseInterceptors(FilesInterceptor('files', 20))
  create(@UploadedFiles() files: Express.Multer.File[], @Body('data') createProductDto: string) {
    const parsedData = JSON.parse(createProductDto);
    return this.productsService.createProductWithCascade(files, parsedData);
  }

  @Get()
  async findAll(@Query() PaginationDto: PaginationDto) {
    const response = await this.productsService.findAll(PaginationDto);
    return {...response, message: 'Productos Encontrados'}
  }

  @Get('supplier/:id')
  async findProductosBySupplier(@Query() PaginationDto: PaginationDto, @Param('id') id: number) {
    const response = await this.productsService.findProductBySupplierCode(PaginationDto, id);
    return {...response, message: 'Productos Encontrados'}
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(+id);
  }

  @Patch(':id')
  @UseInterceptors(FilesInterceptor('files', 20))
  async update(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Body('data') updateProductDto: string
  ) {
    const parsedData = JSON.parse(updateProductDto);
    return this.productsService.updateProductWithCascade(+id, files, parsedData);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.softDeleteProduct(+id);
  }
}
