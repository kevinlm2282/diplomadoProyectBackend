import { ProductSize } from "src/product-size/entities/product-size.entity";
import { Product } from "src/products/entities/product.entity";
import { Supplier } from "src/supplier/entities/supplier.entity";
import { Column, Entity, JoinColumn, ManyToMany, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity('prices')
export class Price {
    @PrimaryGeneratedColumn()
    id:number

    @Column({nullable: true})
    min:number

    @Column({nullable: true})
    max:number

    @Column({nullable: true})
    package:number

    @Column({nullable: true})
    price:number

    @ManyToOne(() => Supplier, (supplier) => supplier.prices, { nullable: false, onDelete: 'CASCADE'})
    @JoinColumn({name: 'supplierId'})
    supplier: Supplier
    @Column()
    supplierId: number;

    @ManyToOne(() => ProductSize, (productSize) => productSize.prices, {
        nullable: false,
        onDelete: 'CASCADE'
    })
    @JoinColumn({ name: 'product_size_id' })
    productSize: ProductSize;

    @Column()
    product_size_id: number;
}
