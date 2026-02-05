import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, body } = request;
    const startTime = Date.now();

    this.logger.log(`📥 [${method}] ${url} - Inicio`);
    if (!!body && Object.keys(body).length > 0) {
      console.log("error: ", Object.keys(body).length)
      this.logger.debug(`Body: ${JSON.stringify(body)}`);
    }

    return next.handle().pipe(
      map((data) => {
        const duration = Date.now() - startTime;
        this.logger.log(`📤 [${method}] ${url} - Completado en ${duration}ms`);
        return data;
      }),
      catchError((error) => {
        const duration = Date.now() - startTime;
        this.logger.error(
          `❌ [${method}] ${url} - Error en ${duration}ms: ${error.message}`,
        );
        return throwError(() => error);
      }),
    );
  }
}