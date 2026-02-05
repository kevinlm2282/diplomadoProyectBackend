
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class S3Service {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly logger = new Logger(S3Service.name);

  constructor(private configService: ConfigService) {
    this.s3Client = new S3Client({
      region: this.configService.get<string>('AWS_S3_BUCKET'),
      credentials: {
        accessKeyId: this.configService.get<any>('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.get<any>('AWS_SECRET_ACCESS_KEY'),
      },
    });
    this.bucketName = this.configService.get<any>('AWS_S3_BUCKET_NAME');
  }

  /**
   * Sube un archivo a S3
   * @param file - Archivo de multer
   * @param folder - Carpeta dentro del bucket (opcional)
   * @returns URL del archivo subido
   */
  async uploadFile(file: Express.Multer.File, folder?: string): Promise<string> {
    try {
      const fileName = `${Date.now()}-${file.originalname}`;
      const key = folder ? `${folder}/${fileName}` : fileName;

      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'public-read', // Cambia a 'private' si no quieres acceso público
      });

      await this.s3Client.send(command);

      // URL pública del archivo
      const fileUrl = `https://${this.bucketName}.s3.${this.configService.get('AWS_REGION')}.amazonaws.com/${key}`;
      
      this.logger.log(`Archivo subido exitosamente: ${fileUrl}`);
      return fileUrl;
    } catch (error) {
      this.logger.error('Error al subir archivo a S3', error);
      throw new Error('Error al subir archivo a S3');
    }
  }

  /**
   * Genera una URL firmada temporal para acceso privado
   * @param key - Ruta del archivo en S3
   * @param expiresIn - Tiempo de expiración en segundos (default: 3600)
   */
  async getSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      const signedUrl = await getSignedUrl(this.s3Client, command, { expiresIn });
      return signedUrl;
    } catch (error) {
      this.logger.error('Error al generar URL firmada', error);
      throw new Error('Error al generar URL firmada');
    }
  }

  /**
   * Elimina un archivo de S3
   * @param fileUrl - URL completa del archivo o solo la key
   */
  async deleteFile(fileUrl: string): Promise<void> {
    try {
      // Extrae la key de la URL si es una URL completa
      const key = fileUrl.includes('amazonaws.com')
        ? fileUrl.split('.com/')[1]
        : fileUrl;

      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      await this.s3Client.send(command);
      this.logger.log(`Archivo eliminado: ${key}`);
    } catch (error) {
      this.logger.error('Error al eliminar archivo de S3', error);
      throw new Error('Error al eliminar archivo de S3');
    }
  }
}
