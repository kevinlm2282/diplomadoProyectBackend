import { Cotizaciones } from "src/cotizaciones/entities/cotizacione.entity";
import { Product } from "src/products/entities/product.entity";
import { Column, Entity, JoinColumn, ManyToMany, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity('product-cotizacion')
export class ProductCotizacion {

    @PrimaryGeneratedColumn()
    id:number

    @Column({nullable: true})
    amountOrdered:number

    @Column({nullable: true})
    amountDelivered:number

    // Relación ManyToOne con Product
    @ManyToOne(() => Product, (product) => product.productCotizaciones, { })
    @JoinColumn()
    product: Product

    // Relación ManyToOne con Cotizaciones
    @ManyToOne(() => Cotizaciones, (cotizacion) => cotizacion.productCotizaciones, {  })
    @JoinColumn()
    cotizacion: Cotizaciones    

}