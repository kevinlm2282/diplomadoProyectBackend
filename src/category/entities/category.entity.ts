
import { Product } from 'src/products/entities/product.entity';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

@Entity('categories')
export class Category {
    
    @PrimaryGeneratedColumn()
    id:number

    @Column({length: 100})
    name:string

    @Column({length: 100})
    description:string

    @OneToMany(()=>Product, (product)=>product.category)
    product:Product[]
}
