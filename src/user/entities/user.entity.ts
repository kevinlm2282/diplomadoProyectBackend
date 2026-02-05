import { Client } from "src/client/entities/client.entity";
import { Supplier } from "src/supplier/entities/supplier.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id:number

    @Column({length: 100, nullable: true})
    email:string

    @Column({length: 100 ,nullable: true})
    password:string

    @Column({length: 100, nullable: true})
    typeAccount:string    

    @OneToOne(() => Supplier, (supplier) => supplier.user)
    supplier: Supplier

    @OneToOne(() => Client, (client) => client.user)
    client: Client

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deleteAt: Date;
}

