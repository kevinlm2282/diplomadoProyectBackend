import { User } from "src/user/entities/user.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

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

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deleteAt: Date;
}