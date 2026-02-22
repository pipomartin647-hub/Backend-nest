import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';

/**
 * Filtro global que captura TODAS las excepciones y las devuelve
 * en un formato uniforme:
 * {
 *   success: false,
 *   statusCode: 400,
 *   message: "El email ya está registrado",
 *   error: "Conflict",
 *   timestamp: "2026-02-22T16:00:00.000Z",
 *   path: "/auth/register"
 * }
 *
 * Maneja:
 * - HttpException (NestJS nativo — NotFound, Unauthorized, BadRequest, etc.)
 * - Errores conocidos de Prisma (violaciones de unique, FK no encontrada, etc.)
 * - Errores inesperados (500 genérico, sin exponer detalles internos)
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Error interno del servidor';
    let error = 'Internal Server Error';

    // ── 1. HttpException de NestJS ────────────────────────────────────────────
    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const body = res as Record<string, unknown>;
        message = (body.message as string | string[]) ?? exception.message;
        error = (body.error as string) ?? exception.name;
      }
    }

    // ── 2. Errores conocidos de Prisma ────────────────────────────────────────
    else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      switch (exception.code) {
        case 'P2002':
          // Violación de restricción UNIQUE
          statusCode = HttpStatus.CONFLICT;
          message = 'Ya existe un registro con ese valor único';
          error = 'Conflict';
          break;
        case 'P2025':
          // Registro no encontrado (ej. update/delete sobre ID inexistente)
          statusCode = HttpStatus.NOT_FOUND;
          message = 'Registro no encontrado';
          error = 'Not Found';
          break;
        case 'P2003':
          // Violación de FK
          statusCode = HttpStatus.BAD_REQUEST;
          message = 'Referencia a un registro inexistente';
          error = 'Bad Request';
          break;
        default:
          statusCode = HttpStatus.BAD_REQUEST;
          message = 'Error en la base de datos';
          error = 'Database Error';
          this.logger.error(`Prisma ${exception.code}: ${exception.message}`);
      }
    }

    // ── 3. Error de validación de Prisma (esquema / datos malformados) ─────────
    else if (exception instanceof Prisma.PrismaClientValidationError) {
      statusCode = HttpStatus.BAD_REQUEST;
      message = 'Datos inválidos enviados a la base de datos';
      error = 'Bad Request';
    }

    // ── 4. Cualquier otro error inesperado ────────────────────────────────────
    else {
      this.logger.error(exception);
    }

    response.status(statusCode).json({
      success: false,
      statusCode,
      message,
      error,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
