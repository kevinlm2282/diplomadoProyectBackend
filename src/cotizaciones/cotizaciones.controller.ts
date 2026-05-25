import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query } from '@nestjs/common';
import { CotizacionesService } from './cotizaciones.service';
import { CreateCotizacionDto } from './dto/create-cotizacione.dto';
import { UpdateCotizacionDto } from './dto/update-cotizacione.dto';
import { PaginationDto } from 'src/common/dto/pagination.dto';

@Controller('cotizaciones')
export class CotizacionesController {
    constructor(private readonly cotizacionesService: CotizacionesService) {}

    @Post()
    create(@Body() createCotizacionDto: CreateCotizacionDto) {
        return this.cotizacionesService.create(createCotizacionDto);
    }

    @Get()
    findAll() {
        return this.cotizacionesService.findAll();
    }

    @Post('user')
    findAllByUser(@Body() userData: any) {
        return this.cotizacionesService.findCotizacionesByAccount(userData);
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.cotizacionesService.findOne(id);
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateCotizacionDto: UpdateCotizacionDto
    ) {
        return this.cotizacionesService.update(id, updateCotizacionDto);
    }

    @Patch('venta/:id')
    venta(
        @Param('id') id: number,
    ) {
        return this.cotizacionesService.sellPending(id);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.cotizacionesService.remove(id);
    }

    @Patch(':id/delivery')
    updateDelivery(
        @Param('id', ParseIntPipe) id: number,
        @Body() body: {
        claim?: boolean
        claimText?: string
        productCotizaciones: { id: number; amountDelivered: number }[]
        },
    ) {
        return this.cotizacionesService.updateDelivery(id, body)
    }    

    @Patch(':id/cancel')
    cancelSell(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.cotizacionesService.cancelSell(id)
    }        
}
