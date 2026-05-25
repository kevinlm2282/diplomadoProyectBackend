import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { SupplierService } from './supplier.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { PaginationDto } from 'src/common/dto/pagination.dto';

@Controller('supplier')
export class SupplierController {
  constructor(private readonly supplierService: SupplierService) {}

//   {
//   "company_name": "carlos",
//   "email": "carlos",
//   "password": "carlos",
//   "nit": "carlos"
//   "address":"",
//   "phone":"",
//   "logo":"",
//   "company_description":""
// }

  @Post()
  create(@Body() createSupplierDto: CreateSupplierDto) {
    return this.supplierService.create(createSupplierDto);
  }

  @Get()
  async findAll(@Query() paginationDto: PaginationDto) {
    const response = await this.supplierService.findAll(paginationDto);
    return {...response, message: 'Proveedores Encontrados'}
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const supplier = await this.supplierService.findOne(parseInt(id));
    return { data: supplier, message: 'Proveedor encontrado'}
  }

  @Get(':id/profile')
  async getSupplierProfile(@Param('id', ParseIntPipe) id: number) {
    const supplier = await this.supplierService.findByIdWithProducts(id);
    return {
      data: supplier,
      message: 'Supplier obtenido correctamente',
    };
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateSupplierDto: UpdateSupplierDto) {
    return this.supplierService.update(+id, updateSupplierDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.supplierService.remove(+id);
  }
}
