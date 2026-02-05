import { Supplier } from "src/supplier/entities/supplier.entity"
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm"

@Entity('deparments')
export class Deparments {
    @PrimaryGeneratedColumn()
    id:number

    @Column({length: 100})
    name:string

    @Column({length: 100})
    description:string

    @OneToMany(()=> Supplier, (supplier) => supplier.deparment)
    supplier:Supplier
}