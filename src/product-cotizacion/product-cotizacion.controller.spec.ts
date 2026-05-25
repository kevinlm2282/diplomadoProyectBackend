import { Test, TestingModule } from '@nestjs/testing';
import { ProductCotizacionController } from './product-cotizacion.controller';
import { ProductCotizacionService } from './product-cotizacion.service';

describe('ProductCotizacionController', () => {
  let controller: ProductCotizacionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductCotizacionController],
      providers: [ProductCotizacionService],
    }).compile();

    controller = module.get<ProductCotizacionController>(ProductCotizacionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
