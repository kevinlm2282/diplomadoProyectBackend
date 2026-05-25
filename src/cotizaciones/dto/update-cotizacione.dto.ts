import { CreateCotizacionDto } from "./create-cotizacione.dto";

export class UpdateCotizacionDto implements Partial<CreateCotizacionDto> {
    dateDelivery?: string;
    deliveryAddress?: string;
    claim?: boolean;
    saleStatus?: boolean;
    clientId?: number;
    supplierId?: number;
    products?: {
        productId: number;
        amountOrdered?: number;
        amountDelivered?: number;
    }[];
}
