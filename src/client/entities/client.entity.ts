import { Cotizaciones } from "src/cotizaciones/entities/cotizacione.entity";
import { User } from "src/user/entities/user.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('clients')
export class Client {
    @PrimaryGeneratedColumn()
    id:number

    @Column({length: 100})
    name:string

    @Column({length: 100, nullable: true})
    last_name_paternal:string

    @Column({length: 100, nullable: true})
    last_name_maternal:string

    @Column({length: 100})
    address:string  
    
    @Column({length: 100, nullable: true})
    phone_number:string        

    @OneToOne(() => User, (user) => user.supplier)
    @JoinColumn()
    user: User

    // Un cliente puede tener muchas cotizaciones
    @OneToMany(() => Cotizaciones, (cotizacion) => cotizacion.client)
    cotizaciones: Cotizaciones[]

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deleteAt: Date;
}