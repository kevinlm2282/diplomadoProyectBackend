import { Controller, Get, Query } from "@nestjs/common";
import { DeparmentsService } from "./deparments.service";
import { PaginationDto } from "src/common/dto/pagination.dto";

@Controller('departments')
export class DepartmentsController{
    constructor(private readonly departmentsService: DeparmentsService){}

    @Get()
    async findAll(@Query() paginationDto: PaginationDto) {
      const response = await this.departmentsService.findAll(paginationDto);
      return {...response, message: 'Departamentos Encontrados'}
    }
}