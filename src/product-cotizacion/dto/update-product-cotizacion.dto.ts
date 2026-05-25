import { PartialType } from '@nestjs/mapped-types';
import { CreateProductCotizacionDto } from './create-product-cotizacion.dto';

export class UpdateProductCotizacionDto extends PartialType(CreateProductCotizacionDto) {}
