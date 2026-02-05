import { CreatePriceDto } from "src/prices/dto/create-price.dto";

export class CreateProductDto {
    name:string;
    manufacture_brand: string;
    description: string;
    category: number;
    sizePrices: SizePriceDto[];
    colors: number[];
    origin:string
    supplier_code: number;
    state:string;
}

export class SizePriceDto{
    size: number;
    prices: CreatePriceDto[];
}
