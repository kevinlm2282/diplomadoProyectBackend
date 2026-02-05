import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  BadRequestException,
  Delete,
  Body,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { S3Service } from './s3.service';

@Controller('upload')
export class UploadController {
  constructor(private readonly s3Service: S3Service) {}

  /**
   * Endpoint para subir una sola imagen
   * POST /upload/image
   */
  @Post('image')
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|gif|webp)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No se proporcionó ningún archivo');
    }

    const imageUrl = await this.s3Service.uploadFile(file, 'images');

    return {
      message: 'Imagen subida exitosamente',
      url: imageUrl,
      filename: file.originalname,
      size: file.size,
    };
  }

  /**
   * Endpoint para subir múltiples imágenes
   * POST /upload/images
   */
  @Post('images')
  @UseInterceptors(FilesInterceptor('files', 10)) // Máximo 10 archivos
  async uploadMultipleImages(
    @UploadedFiles(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|gif|webp)$/ }),
        ],
      }),
    )
    files: Express.Multer.File[],
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No se proporcionaron archivos');
    }

    const uploadPromises = files.map((file) =>
      this.s3Service.uploadFile(file, 'images'),
    );

    const urls = await Promise.all(uploadPromises);

    return {
      message: `${files.length} imágenes subidas exitosamente`,
      images: urls.map((url, index) => ({
        url,
        filename: files[index].originalname,
        size: files[index].size,
      })),
    };
  }

  /**
   * Endpoint para eliminar una imagen
   * DELETE /upload/image
   */
  @Delete('image')
  async deleteImage(@Body('url') url: string) {
    if (!url) {
      throw new BadRequestException('Se requiere la URL del archivo');
    }

    await this.s3Service.deleteFile(url);

    return {
      message: 'Imagen eliminada exitosamente',
    };
  }
}
