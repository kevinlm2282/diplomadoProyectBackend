import { Price } from "src/prices/entities/price.entity";
import { Product } from "src/products/entities/product.entity";
import { Size } from "src/size/entities/size.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('product_sizes')
export class ProductSize {
    
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Product, (product) => product.productSizes, {
        nullable: false,
        onDelete: 'CASCADE'
    })
    @JoinColumn({ name: 'product_id' })
    product: Product;

    @Column()
    product_id: number;


    @ManyToOne(() => Size, (size) => size.productSizes, {
        nullable: false,
        onDelete: 'RESTRICT',
        eager: false
    })
    @JoinColumn({ name: 'size_id' })
    size: Size;

    @Column()
    size_id: number;

    @Column({ default: true })
    state: boolean;

    @OneToMany(() => Price, (price) => price.productSize, {
        cascade: true
    })
    prices: Price[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deleteAt: Date;


}
