import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { ColorsService } from './colors.service';
import { CreateColorDto } from './dto/create-color.dto';
import { UpdateColorDto } from './dto/update-color.dto';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('colors')
export class ColorsController {
  constructor(private readonly colorsService: ColorsService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  create(
    @UploadedFile() file: Express.Multer.File,
    @Body('data') createColorDto: string
  ) {
    const parsedData = JSON.parse(createColorDto);
    return this.colorsService.create(file, parsedData);
  }

  @Get()
  async findAll(@Query() paginationDto: PaginationDto) {
    const response = await this.colorsService.findAll(paginationDto);
    return {...response, message: 'Todos los colores encontrados encontrados'}
  }
  
  @Get('supplier/:id')
  async findThicknessBySupplier(@Query() paginationDto: PaginationDto, @Param('id') id: number) {
    const response = await this.colorsService.findColorsBySupplierCode(paginationDto, id);
    return {...response, message: `Colores encontrados para el supplier ${id}`}
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.colorsService.findOne(+id);
  }

  @Patch(':id')
  @UseInterceptors(FileInterceptor('file'))
  update(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('data') updateColorDto: string
  ) {
    const parsedData = JSON.parse(updateColorDto);
    return this.colorsService.update(+id, file, parsedData);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.colorsService.remove(+id);
  }

  @Patch(':id/restore')
  restore(@Param('id') id: string) {
    return this.colorsService.restore(+id);
  }
}
