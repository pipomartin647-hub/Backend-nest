# nest-api-starter

Backend boilerplate listo para producción con **NestJS 11 · Prisma 7 · PostgreSQL 16 · JWT**.

## Stack

| Tecnología | Versión | Uso               |
| ---------- | ------- | ----------------- |
| Node.js    | 24+     | Runtime           |
| NestJS     | 11      | Framework         |
| Prisma     | 7       | ORM               |
| PostgreSQL | 16      | Base de datos     |
| JWT        | —       | Autenticación     |
| Swagger    | —       | Documentación API |
| pnpm       | 10+     | Package manager   |

---

## Inicio rápido (desarrollo)

### 1. Requisitos previos

- Node.js v24+
- PostgreSQL v16+ corriendo localmente
- pnpm v10+

### 2. Instalar dependencias

```bash
pnpm install
```

### 3. Configurar variables de entorno

```bash
cp .env.example .env
```

Edita `.env` con tus valores:

```env
DATABASE_URL="postgresql://postgres:TU_PASSWORD@localhost:5432/boilerplate_db?schema=public"
JWT_SECRET="cambia_esto_por_un_secreto_largo_y_aleatorio"
JWT_EXPIRES_IN="1d"
NODE_ENV="development"
PORT=3001
```

> **Tip:** genera un JWT_SECRET seguro con `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`

### 4. Crear la base de datos

```sql
CREATE DATABASE boilerplate_db;
```

### 5. Ejecutar migraciones y seed

```bash
pnpm prisma migrate dev    # aplica migraciones
pnpm prisma generate       # genera el cliente Prisma
pnpm db:seed               # crea usuarios y contactos de prueba
```

Cuentas creadas por el seed:

| Email                 | Password | Rol   |
| --------------------- | -------- | ----- |
| admin@boilerplate.dev | admin123 | ADMIN |
| user@boilerplate.dev  | user1234 | USER  |

### 6. Levantar el servidor

```bash
pnpm start:dev
```

Servidor disponible en **http://localhost:3001**

---

## Swagger (documentación de la API)

Una vez corriendo, abre en el navegador:

```
http://localhost:3001/api
```

Para probar endpoints protegidos:

1. Llama a `POST /auth/login` con las credenciales del seed.
2. Copia el `access_token` de la respuesta.
3. Click en **Authorize** (candado arriba a la derecha en Swagger UI).
4. Ingresa `Bearer <tu_token>` y confirma.

---

## Variables de entorno

| Variable         | Descripción                    | Ejemplo                               |
| ---------------- | ------------------------------ | ------------------------------------- |
| `DATABASE_URL`   | URL de conexión a PostgreSQL   | `postgresql://user:pass@host:5432/db` |
| `JWT_SECRET`     | Clave secreta para firmar JWTs | `abc123...` (mín. 32 chars)           |
| `JWT_EXPIRES_IN` | Expiración del token           | `1d`, `7d`, `1h`                      |
| `NODE_ENV`       | Entorno de ejecución           | `development` / `production`          |
| `PORT`           | Puerto del servidor            | `3001`                                |

---

## Endpoints disponibles

### Auth — `/auth`

| Método | Ruta             | Auth | Descripción              |
| ------ | ---------------- | ---- | ------------------------ |
| POST   | `/auth/register` | No   | Crear cuenta             |
| POST   | `/auth/login`    | No   | Login, devuelve JWT      |
| GET    | `/auth/me`       | JWT  | Datos del usuario actual |

### Usuarios — `/users`

| Método | Ruta                     | Auth        | Descripción       |
| ------ | ------------------------ | ----------- | ----------------- |
| GET    | `/users?page=1&limit=20` | JWT         | Listar (páginado) |
| GET    | `/users/:id`             | JWT         | Obtener por ID    |
| PATCH  | `/users/:id`             | JWT         | Actualizar        |
| DELETE | `/users/:id`             | JWT + ADMIN | Soft delete       |

### Contactos — `/contacts`

| Método | Ruta                        | Auth        | Descripción       |
| ------ | --------------------------- | ----------- | ----------------- |
| POST   | `/contacts`                 | JWT         | Crear contacto    |
| GET    | `/contacts?page=1&limit=20` | JWT         | Listar (páginado) |
| GET    | `/contacts/:id`             | JWT         | Obtener por ID    |
| PATCH  | `/contacts/:id`             | JWT         | Actualizar        |
| DELETE | `/contacts/:id`             | JWT + ADMIN | Soft delete       |

### Formato de respuesta unificado

Todos los endpoints devuelven la misma estructura:

```json
// Éxito
{ "success": true, "statusCode": 200, "data": { ... }, "timestamp": "..." }

// Error
{ "success": false, "statusCode": 404, "message": "Not found", "error": "...", "timestamp": "...", "path": "..." }
```

---

## Comandos útiles

```bash
pnpm start:dev              # Servidor en modo watch
pnpm build                  # Compilar a /dist
pnpm start:prod             # Correr build de producción

pnpm prisma migrate dev     # Nueva migración (desarrollo)
pnpm prisma migrate deploy  # Aplicar migraciones (producción)
pnpm prisma studio          # GUI para explorar la BD
pnpm db:seed                # Poblar con datos de prueba

pnpm test                   # Tests unitarios
pnpm test:e2e               # Tests end-to-end
pnpm lint                   # ESLint
```

---

## Agregar un nuevo módulo

```bash
nest g module nombre
nest g service nombre
nest g controller nombre
```

Agrega el modelo en `prisma/schema.prisma` y ejecuta:

```bash
pnpm prisma migrate dev --name add-nombre
pnpm prisma generate
```

---

## Estructura del proyecto

```
src/
 auth/              # Autenticación JWT
    decorators/    # @Roles(), @CurrentUser()
    dto/           # Register, Login DTOs
    guards/        # JwtGuard, RolesGuard
    strategies/    # JWT Strategy
 users/             # CRUD de usuarios
 contacts/          # CRUD de contactos (ejemplo)
 common/
    filters/       # HttpExceptionFilter
    interceptors/  # ResponseInterceptor
 prisma/            # PrismaService y PrismaModule
 main.ts
prisma/
 schema.prisma
 seed.ts
 migrations/
```

---

## Licencia

MIT — Libre para uso personal y comercial.
