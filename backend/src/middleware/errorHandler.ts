import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  console.error('⚠️ [Error Handler]:', err);

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Error de validación en los datos proporcionados.',
      errors: err.errors.map(e => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  const statusCode = err.status || err.statusCode || 500;
  const message = err.isPublic || statusCode < 500
    ? err.message
    : 'Ocurrió un error interno en el servidor. Por favor, intente nuevamente más tarde.';

  res.status(statusCode).json({
    success: false,
    message,
  });
}
