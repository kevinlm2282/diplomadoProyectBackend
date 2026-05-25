import { Color } from "src/colors/entities/color.entity";
import { Cotizaciones } from "src/cotizaciones/entities/cotizacione.entity";
import { Deparments } from "src/deparments/entities/deparments.entity";
import { Kpi } from "src/kpis/entities/kpi.entity";
import { Price } from "src/prices/entities/price.entity";
import { Product } from "src/products/entities/product.entity";
import { Size } from "src/size/entities/size.entity";
import { User } from "src/user/entities/user.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('suppliers')
export class Supplier {
    @PrimaryGeneratedColumn()
    id:number

    @Column({length: 100})
    company_name:string

    @Column({length: 300})
    email:string

    @Column({length: 300})
    password:string

    @Column({length: 100})
    nit:string

    @Column({length: 200})
    address:string

    @Column({length: 300})
    phone:string

    @ManyToOne(()=>Deparments, (deparments) => deparments.supplier)
    deparment:Deparments

    @OneToMany(()=>Product, (product) => product.supplier)
    products:Product[]

    @OneToMany(() => Color, (color) => color.supplier)
    colors: Color[]

    @OneToMany(() => Size, (size) => size.supplier)
    sizes: Size[]

    @OneToMany(() => Price, (price) => price.supplier)
    prices: Price[]

    @Column({length: 300, nullable: true})
    logo:string

    @Column({length: 300, nullable: true})
    company_description:string

    @OneToOne(() => User, (user) => user.supplier)
    @JoinColumn()
    user: User

    // Un supplier puede tener muchas cotizaciones
    @OneToMany(() => Cotizaciones, (cotizacion) => cotizacion.supplier)
    cotizaciones: Cotizaciones[]   
    
    @OneToOne(() => Kpi, (kpi) => kpi.supplier)
    kpi: Kpi    

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deleteAt: Date;
}
