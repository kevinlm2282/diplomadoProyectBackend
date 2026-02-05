import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Deparments } from './entities/deparments.entity';
import { DeparmentsService } from './deparments.service';
import { DepartmentsController } from './deparments.controller';

@Module({
    imports: [TypeOrmModule.forFeature([Deparments])],
    providers: [DeparmentsService],
    controllers: [DepartmentsController]
})
export class DeparmentsModule {}
