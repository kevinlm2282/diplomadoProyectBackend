export class CreateProductCotizacionDto {
    productId: number;
    amountOrdered?: number;
    amountDelivered?: number;
}

export class CreateCotizacionDto {
    dateDelivery: string;
    deliveryAddress?: string;
    claim?: boolean;
    saleStatus?: boolean;
    clientId: number;
    supplierId: number;
    products: CreateProductCotizacionDto[];
}
