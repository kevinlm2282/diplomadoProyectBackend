import { CallHandler, ExecutionContext, HttpException, HttpStatus, NestInterceptor } from "@nestjs/common";
import { catchError, Observable, throwError } from "rxjs";
import { ErrorResponse } from "../interfaces";

export class ErrorsInterceptor implements NestInterceptor{
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>  {
        const request = context.switchToHttp().getResponse();

        return  next.handle().pipe(
            catchError((error) => {
                const status = error instanceof HttpException ? error.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
                const message = error instanceof HttpException ? error.message  : 'Error interno del servidor';

                const errorResponse: ErrorResponse ={
                    success: false,
                    statusCode: status,
                    message: message,
                    error: error.name || 'Error',
                    timestamp: new Date().toISOString(),
                    path: request.url,
                    details:
                        error instanceof HttpException ? error.getResponse() : null,
                }

                return throwError(() => new HttpException(errorResponse, status))
            })
        )
    }
}