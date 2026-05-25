import { Client } from "src/client/entities/client.entity";
import { ProductCotizacion } from "src/product-cotizacion/entities/product-cotizacion.entity";
import { Supplier } from "src/supplier/entities/supplier.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('cotizaciones')
export class Cotizaciones {

    @PrimaryGeneratedColumn()
    id:number

    @Column({length: 100})
    dateDelivery:string

    @Column({length: 500, nullable: true})
    deliveryAddress:string

    @Column({nullable: true})
    claim:boolean

    @Column({nullable: true})
    status:number

    // Relación OneToMany con ProductCotizacion (tabla intermedia)
    @OneToMany(() => ProductCotizacion, (productCotizacion) => productCotizacion.cotizacion, {
        cascade: true,
        eager: true
    })
    productCotizaciones: ProductCotizacion[]

    // Relación ManyToOne con Client (muchas cotizaciones pueden pertenecer a un cliente)
    @ManyToOne(() => Client, (client) => client.cotizaciones, { eager: true })
    @JoinColumn()
    client: Client

    // Relación ManyToOne con Supplier (muchas cotizaciones pueden pertenecer a un supplier)
    @ManyToOne(() => Supplier, (supplier) => supplier.cotizaciones, { eager: true })
    @JoinColumn()
    supplier: Supplier    

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deleteAt: Date;

}