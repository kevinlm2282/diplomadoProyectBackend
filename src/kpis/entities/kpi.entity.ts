import { Supplier } from "src/supplier/entities/supplier.entity"
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm"

@Entity('kpis')
export class Kpi {
    @PrimaryGeneratedColumn()
    id:number

    @Column({nullable: true, type: 'decimal', precision: 5, scale: 2})
    fillRate:number

    @Column({nullable: true, type: 'decimal', precision: 5, scale: 2})
    AcceptedRate:number

    @Column({nullable: true, type: 'decimal', precision: 5, scale: 2})
    ClaimRate:number
    
    @Column({nullable: true, type: 'decimal', precision: 5, scale: 2})
    CancelRate:number

    @Column({nullable: true, type: 'decimal', precision: 5, scale: 2})
    weightScore:number        

    @OneToOne(() => Supplier, (supplier) => supplier.kpi)
    @JoinColumn()
    supplier: Supplier    

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deleteAt: Date;
}
