import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { Repository } from 'typeorm';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { SizeService } from 'src/size/size.service';
import { PricesService } from 'src/prices/prices.service';
import { DataSource } from 'typeorm';
import { ProductSize } from 'src/product-size/entities/product-size.entity';
import { Price } from 'src/prices/entities/price.entity';
import { Color } from 'src/colors/entities/color.entity';
import { Size } from 'src/size/entities/size.entity';
import { Supplier } from 'src/supplier/entities/supplier.entity';
import { Category } from 'src/category/entities/category.entity';
import { S3Service } from 'src/s3/s3.service';
import { Image } from 'src/images/entities/image.entity';

@Injectable()
export class ProductsService {

  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Image)
    private imageRepository: Repository<Image>,
    @InjectRepository(ProductSize)
    private productSizeRepository: Repository<ProductSize>,
    @InjectRepository(Price)
    private priceRepository: Repository<Price>,
    @InjectRepository(Color)
    private colorRepository: Repository<Color>,
    @InjectRepository(Size)
    private sizeRepository: Repository<Size>,
    @InjectRepository(Supplier)
    private supplierRepository: Repository<Supplier>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,

    private readonly s3Service:S3Service
  ){}

  async createProductWithCascade(file:any, createProductDto: CreateProductDto) {
    console.log('file', file)
    // Buscar entidades relacionadas
    const supplier = await this.supplierRepository.findOne({
      where: { id: createProductDto.supplier_code }
    });
    
    if (!supplier) {
      throw new Error('Proveedor no encontrado');
    }
    
    const category = await this.categoryRepository.findOne({
      where: { id: createProductDto.category }
    });
    
    if (!category) {
      throw new Error('Categoría no encontrada');
    }

    const colors = await this.colorRepository.findByIds(createProductDto.colors);
    
    if (colors.length !== createProductDto.colors.length) {
      throw new Error('Algunos colores no fueron encontrados');
    }

    let image_main: any | null = null
    if(file.length > 0){
      image_main = await this.s3Service.uploadFile(file[0])
      file.shift()
    }
    console.log('la imagen es: ', file);
    
    // Crear el objeto del producto
    const productData = {
      name: createProductDto.name,
      description: createProductDto.description,
      manufacture_brand: createProductDto.manufacture_brand,
      state: 'ACTIVO',
      supplier: supplier,
      category: category,
      origin: createProductDto.origin,
      colors: colors,
      main_image: image_main ?? null,
      productSizes: [],
      images: []
    };
    
    const product = this.productRepository.create(productData);
    const savedProduct = await this.productRepository.save(product);

    // Crear tamaños con precios
    for (const sizePrice of createProductDto.sizePrices) {
      const size = await this.sizeRepository.findOne({
        where: { id: sizePrice.size }
      });

      if (!size) {
        throw new Error(`Talla con ID ${sizePrice.size} no encontrada`);
      }

      const productSizeData = {
        product: savedProduct,
        size: size,
        state: true,
        prices: []
      };
      
      const productSize = this.productSizeRepository.create(productSizeData);
      const savedProductSize = await this.productSizeRepository.save(productSize);

      // Crear precios para cada tamaño
      for (const priceDto of sizePrice.prices) {
        const priceData = {
          min: Number(priceDto.min),
          max: Number(priceDto.max),
          package: 1,
          price: Number(priceDto.price),
          supplier: supplier, // Usar el supplier del contexto
          productSize: savedProductSize
        };
        
        const price = this.priceRepository.create(priceData);
        productSize.prices.push(price);
      }

      product.productSizes.push(productSize);
    }

    if(file.length > 0){
      for (const imageSecond of file) {
        const response = await this.s3Service.uploadFile(imageSecond)
        const imageSaved = {
          name: imageSecond.originalname,
          url: response,
          product: savedProduct
        }
        const imagesCreate = this.imageRepository.create(imageSaved)
        product.images.push(imagesCreate)
      }
    }

    // Guardar todo (cascade guardará productSizes y prices)
    return await this.productRepository.save(product);
    // return
  }

async findAll(paginationDto: PaginationDto) {
  const page = Math.max(1, Number(paginationDto.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(paginationDto.limit) || 10));
  const skip = (page - 1) * limit;

  // Paso 1: obtener solo los IDs paginados correctamente
  const [productIds, total] = await this.productRepository
    .createQueryBuilder('product')
    .select('product.id')
    .skip(skip)
    // .take(limit)
    .orderBy('product.id', 'DESC')
    .getManyAndCount();

  if (productIds.length === 0) {
    return {
      data: [],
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

  const ids = productIds.map((p) => p.id);

  // Paso 2: cargar los datos completos solo para esos IDs
  const data = await this.productRepository
    .createQueryBuilder('product')
    .leftJoinAndSelect('product.category', 'category')
    .leftJoinAndSelect('product.colors', 'colors')
    .leftJoinAndSelect('product.productSizes', 'productSizes')
    .leftJoinAndSelect('productSizes.size', 'size')
    .leftJoinAndSelect('productSizes.prices', 'prices')
    .select([
      'product.id',
      'product.name',
      'product.description',
      'product.manufacture_brand',
      'product.main_image',
      'product.state',
      'category.name',
      'colors.name',
      'productSizes.id',
      'size.id',
      'size.width',
      'size.height',
      'size.thickness',
      'prices.id',
      'prices.min',
      'prices.max',
      'prices.package',
      'prices.price',
    ])
    .whereInIds(ids)
    .orderBy('product.id', 'DESC')
    .addOrderBy('prices.min', 'ASC')
    .getMany();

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


  async findProductBySupplierCode(paginationDto: any, supplier_code: number) {
    console.log('la page es: ', paginationDto.page)
    const page = Math.max(1, Number(paginationDto.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(paginationDto.limit) || 10));
    console.log('pagination: ', page, limit);
    
    const skip = (page - 1) * limit;
    const [data, total] = await this.productRepository.findAndCount({
      where: { supplier: {id: supplier_code} },
      relations: {
        category: true,
        images: true,
        colors:true, 
        supplier: true,
        productSizes: {
          size:true,
          prices: true
        }
      },
      order: { id: 'DESC' },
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

async findOne(id: number) {
  const data = await this.productRepository.createQueryBuilder('product')
    .leftJoinAndSelect('product.category', 'category')
    .leftJoinAndSelect('product.colors', 'colors')
    .leftJoinAndSelect('product.supplier', 'supplier')
    .leftJoinAndSelect('product.images', 'images')
    .leftJoinAndSelect('product.productSizes', 'productSizes')
    .leftJoinAndSelect('productSizes.size', 'size')
    .leftJoinAndSelect('productSizes.prices', 'prices')
    .select([
      // Campos de product
      'product.id',
      'product.name',
      'product.description',
      'product.manufacture_brand',
      'product.main_image',
      'product.origin',
      'product.state',
      'category',
      'colors',
      'images',
      'supplier.id',
      'supplier.company_name',
      'supplier.email',
      'supplier.logo',
      'productSizes.id',
      'size.id',
      'size.width',
      'size.height',
      'size.thickness',
      'prices.id',
      'prices.min',
      'prices.max',
      'prices.package',
      'prices.price',
    ])
    .where('product.id = :id', { id })
    .addOrderBy('prices.min', 'ASC')
    .getOne();

  if (!data) {
    throw new NotFoundException(`Product with id ${id} not found`);
  }

  return {
    data,
  };
}

async updateProductWithCascade(
  productId: number,
  files: Express.Multer.File[],
  updateProductDto: UpdateProductDto
) {
  // Buscar el producto existente con sus relaciones
  const product = await this.productRepository.findOne({
    where: { id: productId },
    relations: ['supplier', 'category', 'colors', 'productSizes', 'productSizes.prices', 'images']
  });

  if (!product) {
    throw new Error('Producto no encontrado');
  }

  // Actualizar proveedor si viene en el DTO
  if (updateProductDto.supplier_code) {
    const supplier = await this.supplierRepository.findOne({
      where: { id: updateProductDto.supplier_code }
    });
    
    if (!supplier) {
      throw new Error('Proveedor no encontrado');
    }
    product.supplier = supplier;
  }

  // Actualizar categoría si viene en el DTO
  if (updateProductDto.category) {
    const category = await this.categoryRepository.findOne({
      where: { id: updateProductDto.category }
    });
    
    if (!category) {
      throw new Error('Categoría no encontrada');
    }
    product.category = category;
  }

  // Actualizar colores si vienen en el DTO
  if (updateProductDto.colors && updateProductDto.colors.length > 0) {
    const colors = await this.colorRepository.findByIds(updateProductDto.colors);
    
    if (colors.length !== updateProductDto.colors.length) {
      throw new Error('Algunos colores no fueron encontrados');
    }
    product.colors = colors;
  }

  // Actualizar campos básicos
  if (updateProductDto.name) product.name = updateProductDto.name;
  if (updateProductDto.description) product.description = updateProductDto.description;
  if (updateProductDto.manufacture_brand) product.manufacture_brand = updateProductDto.manufacture_brand;
  if (updateProductDto.origin) product.origin = updateProductDto.origin;
  if (updateProductDto.state) product.state = updateProductDto.state;

  // Manejo de imágenes
  if (files && files.length > 0) {
    // La primera imagen se asigna a main_image
    const mainImageFile = files[0];
    const mainImageUrl = await this.s3Service.uploadFile(mainImageFile);
    
    // Si ya existía una main_image, podrías eliminarla de S3 aquí
    // await this.s3Service.deleteFile(product.main_image);
    
    product.main_image = mainImageUrl;

    // El resto de imágenes van a la tabla images
    const remainingFiles = files.slice(1);
    
    if (remainingFiles.length > 0) {
      // Opcional: eliminar imágenes antiguas
      // if (product.images && product.images.length > 0) {
      //   for (const oldImage of product.images) {
      //     await this.s3Service.deleteFile(oldImage.url);
      //     await this.imageRepository.remove(oldImage);
      //   }
      // }

      const newImages:any = [];
      for (const imageFile of remainingFiles) {
        const imageUrl = await this.s3Service.uploadFile(imageFile);
        const imageSaved = this.imageRepository.create({
          name: imageFile.originalname,
          url: imageUrl,
          product: product
        });
        newImages.push(imageSaved);
      }
      
      // Agregar nuevas imágenes a las existentes o reemplazarlas
      if (!product.images) {
        product.images = [];
      }
      product.images.push(...newImages);
    }
  }

  // Actualizar tamaños y precios si vienen en el DTO
  if (updateProductDto.sizePrices && updateProductDto.sizePrices.length > 0) {
    // Eliminar productSizes antiguos y sus precios (cascade delete debería manejar esto)
    if (product.productSizes && product.productSizes.length > 0) {
      await this.productSizeRepository.remove(product.productSizes);
    }
    
    product.productSizes = [];

    // Crear nuevos productSizes con precios
    for (const sizePrice of updateProductDto.sizePrices) {
      const size = await this.sizeRepository.findOne({
        where: { id: sizePrice.size }
      });

      if (!size) {
        throw new Error(`Talla con ID ${sizePrice.size} no encontrada`);
      }

      const productSizeData = {
        product: product,
        size: size,
        state: true,
        prices: []
      };
      
      const productSize = this.productSizeRepository.create(productSizeData);
      const savedProductSize = await this.productSizeRepository.save(productSize);

      // Crear precios para cada tamaño
      for (const priceDto of sizePrice.prices) {
        const priceData = {
          min: Number(priceDto.min),
          max: Number(priceDto.max),
          package: 1,
          price: Number(priceDto.price),
          supplier: product.supplier,
          productSize: savedProductSize
        };
        
        const price = this.priceRepository.create(priceData);
        productSize.prices.push(price);
      }

      product.productSizes.push(productSize);
    }
  }

  // Guardar todas las actualizaciones
  return await this.productRepository.save(product);
}

  async softDeleteProduct(productId: number) {
    // Buscar el producto
    const product = await this.productRepository.findOne({
      where: { id: productId }
    });

    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    // Verificar si ya está inactivo
    if (product.state === 'INACTIVO') {
      throw new BadRequestException('El producto ya está inactivo');
    }

    // Cambiar el estado a INACTIVO
    product.state = 'INACTIVO';
    
    const updatedProduct = await this.productRepository.save(product);

    return updatedProduct
  }
}
