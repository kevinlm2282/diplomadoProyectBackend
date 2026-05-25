import { Category } from "src/category/entities/category.entity";
import { Color } from "src/colors/entities/color.entity";
import { Image } from "src/images/entities/image.entity";
import { Price } from "src/prices/entities/price.entity";
import { ProductCotizacion } from "src/product-cotizacion/entities/product-cotizacion.entity";
import { ProductSize } from "src/product-size/entities/product-size.entity";
import { Size } from "src/size/entities/size.entity";
import { Supplier } from "src/supplier/entities/supplier.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinTable, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('products')
export class Product {

    @PrimaryGeneratedColumn()
    id:number

    @Column({length: 400})
    name:string

    @Column({length: 500})
    description:string

    @Column({length: 100})
    manufacture_brand:string

    @Column({nullable: true})
    main_image:string

    @Column({length: 100, nullable:true})
    origin:string    

    @OneToMany(() => Image, (image) => image.product, {
        cascade: true 
    })
    images: Image[];    

    @Column({length: 100})
    state:string

    @ManyToOne(()=>Supplier, (supplier) => supplier.id)
    supplier:Supplier

    @ManyToOne(()=>Category, (category) => category.id)
    category:Category

    @ManyToMany(() => Color, (color) => color.products, { 
        cascade: true,
        eager: false
    })
    @JoinTable({
        name: 'product_colors',
        joinColumn: {
        name: 'product_id',
        referencedColumnName: 'id',
        },
        inverseJoinColumn: {
        name: 'color_id',
        referencedColumnName: 'id',
        },
    })
    colors: Color[];

    @OneToMany(() => ProductSize, (productSize) => productSize.product, {
        cascade: true 
    })
    productSizes: ProductSize[];

    @OneToMany(() => ProductCotizacion, (productCotizacion) => productCotizacion.product)
    productCotizaciones: ProductCotizacion[]    

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deleteAt: Date;

}
