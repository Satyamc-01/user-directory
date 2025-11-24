// http-logger.interceptor.ts
import { HttpInterceptorFn, HttpEventType } from '@angular/common/http';
import { tap } from 'rxjs/operators';

export const httpLoggerInterceptor: HttpInterceptorFn = (req, next) => {
  const started = Date.now();
  console.log('%c[HTTP REQUEST]', 'color: blue', req.method, req.url);

  return next(req).pipe(
    tap({
      next: (event) => {
        if (event.type === HttpEventType.Response) {
          const time = Date.now() - started;
          console.log(
            '%c[HTTP RESPONSE]',
            'color: green',
            `${req.method} ${req.url} - ${time}ms`
          );
        }
      },
      error: (err) => {
        const time = Date.now() - started;
        console.error(
          '%c[HTTP ERROR]',
          'color: red',
          `${req.method} ${req.url} - ${time}ms`,
          err
        );
      }
    })
  );
};
