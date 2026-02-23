/**
 * Seed de base de datos
 * Crea datos de prueba para desarrollo.
 *
 * Uso:
 *   pnpm prisma db seed
 *
 * O manualmente:
 *   npx tsx prisma/seed.ts
 */
import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Iniciando seed...');

  // ── Limpiar datos previos (solo dev) ────────────────────────────────────────
  await prisma.contact.deleteMany();
  await prisma.user.deleteMany();

  // ── Usuarios ────────────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword  = await bcrypt.hash('user1234', 10);

  const admin = await prisma.user.create({
    data: {
      email:    'admin@boilerplate.dev',
      password: adminPassword,
      name:     'Admin',
      role:     Role.ADMIN,
    },
  });

  const user = await prisma.user.create({
    data: {
      email:    'user@boilerplate.dev',
      password: userPassword,
      name:     'Usuario Demo',
      role:     Role.USER,
    },
  });

  console.log(`✅ Usuarios creados: ${admin.email}, ${user.email}`);

  // ── Contactos ───────────────────────────────────────────────────────────────
  const contacts = await prisma.contact.createMany({
    data: [
      { name: 'Ana García',     email: 'ana@ejemplo.com',    phone: '+34 600 111 222', category: 'Cliente',   color: '#6366f1', createdBy: admin.id },
      { name: 'Carlos López',   email: 'carlos@ejemplo.com', phone: '+34 600 333 444', category: 'Proveedor', color: '#22c55e', createdBy: admin.id },
      { name: 'María Martínez', email: 'maria@ejemplo.com',  phone: '+34 600 555 666', category: 'Cliente',   color: '#f59e0b', createdBy: user.id  },
      { name: 'Pedro Sánchez',  email: 'pedro@ejemplo.com',  phone: '+34 600 777 888', category: 'Socio',     color: '#ec4899', createdBy: user.id  },
      { name: 'Laura Fernández',email: 'laura@ejemplo.com',  phone: '+34 600 999 000', category: 'Cliente',   color: '#14b8a6', createdBy: admin.id },
    ],
  });

  console.log(`✅ Contactos creados: ${contacts.count}`);
  console.log('');
  console.log('──────────────────────────────────────');
  console.log('  Credenciales de prueba:');
  console.log('  ADMIN  → admin@boilerplate.dev / admin123');
  console.log('  USER   → user@boilerplate.dev  / user1234');
  console.log('──────────────────────────────────────');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
