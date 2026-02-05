import { ProductSize } from "src/product-size/entities/product-size.entity";
import { Supplier } from "src/supplier/entities/supplier.entity";
import { Column, Entity, JoinColumn, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";

@Entity('sizes')
export class Size {
    @PrimaryGeneratedColumn()
    id:number

    @Column({nullable: true})
    width:number

    @Column({nullable: true})
    height:number

    @Column({nullable: true})
    thickness:number

    @ManyToOne(() => Supplier, (supplier) => supplier.sizes, { nullable: false, onDelete: 'CASCADE'})
    @JoinColumn({name: 'supplierId'})
    supplier: Supplier

    @Column()
    supplierId: number;

    @OneToMany(() => ProductSize, (productSize) => productSize.size)
    productSizes: ProductSize[];
}
