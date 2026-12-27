import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    HttpException,
} from '@nestjs/common';

import {
    Observable,
    tap,
    finalize,
    catchError,
    throwError,
} from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
    intercept(
        context: ExecutionContext,
        next: CallHandler,
    ): Observable<any> {

        const httpContext = context.switchToHttp();
        const request = httpContext.getRequest();
        const response = httpContext.getResponse();

        const method = request.method;
        const url = request.url;
        const startTime = Date.now();

        let statusCode: number;

        return next.handle().pipe(
            tap(() => {
                statusCode = response.statusCode;
            }),

            catchError((error) => {
                statusCode = error instanceof HttpException
                    ? error.getStatus()
                    : 500;

                return throwError(() => error);
            }),

            finalize(() => {
                const duration = Date.now() - startTime;

                console.log(
                    `[HTTP] ${method} ${url} - Status: ${statusCode} - Durée: ${duration}ms`,
                );
            }),
        );
    }
}