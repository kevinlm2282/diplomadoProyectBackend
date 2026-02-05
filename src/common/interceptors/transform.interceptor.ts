import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { StandardResponse } from "../interfaces";
import { map } from 'rxjs/operators';
import { Observable } from "rxjs";

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, StandardResponse<T>>{
    intercept(
        context: ExecutionContext, 
        next: CallHandler
    ): Observable<StandardResponse<T>> {
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();

        return next.handle().pipe(
            map((responseData) => {
                let finalData: any;
                let finalMessage: string;
                let additionalProps: any = {};

                if (responseData && typeof responseData === 'object' && 'data' in responseData) {
                    finalData = responseData.data;
                    finalMessage = responseData.message || 'Operación exitosa';
                    const { data, message, ...rest } = responseData;
                    additionalProps = rest;
                } else {
                    finalData = responseData;
                    finalMessage = responseData?.message || 'Operación exitosa';
                }

                return {
                    success: true,
                    statusCode: response.statusCode,
                    message: finalMessage,
                    data: finalData,
                    ...additionalProps,
                    timestamp: new Date().toISOString(),
                    path: request.url,
                };
            })
        )
    }
}