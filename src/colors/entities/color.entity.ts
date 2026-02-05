import { Product } from "src/products/entities/product.entity";
import { Supplier } from "src/supplier/entities/supplier.entity";
import { Column, Entity, JoinColumn, ManyToMany, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity('colors')
export class Color {

    @PrimaryGeneratedColumn()
    id:number

    @Column({length: 100})
    name:string

    @Column({length: 500, nullable: true})
    image:string

    @ManyToOne(() => Supplier, (supplier) => supplier.colors, { nullable: false, onDelete: 'CASCADE'})
    @JoinColumn({name: 'supplierId'})
    supplier: Supplier

    @Column()
    supplierId: number;

    @ManyToMany(() => Product, (product) => product.colors)
    products: Product[];

}
