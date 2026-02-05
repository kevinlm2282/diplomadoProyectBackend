import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Deparments } from "./entities/deparments.entity";
import { Repository } from "typeorm";
import { PaginationDto } from "src/common/dto/pagination.dto";

@Injectable()
export class DeparmentsService {

  constructor(
    @InjectRepository(Deparments)
    private deparmentRepository: Repository<Deparments>,
  ){}

async findAll(paginationDto: PaginationDto){
  const page = Math.max(1, Number(paginationDto.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(paginationDto.limit) || 10));
  
  const skip = (page - 1) * limit;
  const [data, total] = await this.deparmentRepository.findAndCount({
    order: { id: 'ASC' },
    skip: skip,
    take: limit
  })
    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1,
      },
    };
}
}