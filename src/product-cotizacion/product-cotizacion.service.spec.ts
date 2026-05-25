import { Test, TestingModule } from '@nestjs/testing';
import { ProductCotizacionService } from './product-cotizacion.service';

describe('ProductCotizacionService', () => {
  let service: ProductCotizacionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProductCotizacionService],
    }).compile();

    service = module.get<ProductCotizacionService>(ProductCotizacionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
