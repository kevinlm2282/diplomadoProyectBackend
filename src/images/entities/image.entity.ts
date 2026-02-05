import { Product } from "src/products/entities/product.entity"
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm"

@Entity('images')
export class Image {

    @PrimaryGeneratedColumn()
    id:number

    @Column({length: 100, nullable: true})
    name:string
    
    @Column({nullable: true})
    url:string

    @ManyToOne(() => Product, (product) => product.images, { nullable: false, onDelete: 'CASCADE'})
    @JoinColumn({name: 'productId'})
    product: Product
    @Column()
    productId: number;
}
