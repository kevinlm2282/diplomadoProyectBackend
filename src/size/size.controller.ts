import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { SizeService } from './size.service';
import { CreateSizeDto } from './dto/create-size.dto';
import { UpdateSizeDto } from './dto/update-size.dto';
import { PaginationDto } from 'src/common/dto/pagination.dto';

@Controller('size')
export class SizeController {
  constructor(private readonly sizesService: SizeService) {}

  @Post()
  create(@Body() createSizeDto: CreateSizeDto) {
    return this.sizesService.create(createSizeDto);
  }

  @Get()
  findAll() {
    return this.sizesService.findAll();
  }

  @Get('supplier/:id')
  async findProductosBySupplier(@Query() PaginationDto: PaginationDto, @Param('id') id: number) {
    const response = await this.sizesService.findSizesBySupplierCode(PaginationDto, id);
    return {...response, message: 'Tamaños Encontrados'}
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.sizesService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateSizeDto: UpdateSizeDto
  ) {
    return this.sizesService.update(+id, updateSizeDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.sizesService.remove(+id);
  }

  @Patch(':id/restore')
  restore(@Param('id') id: string) {
    return this.sizesService.restore(+id);
  }
}
