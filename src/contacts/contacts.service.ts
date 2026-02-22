import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';

@Injectable()
export class ContactsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateContactDto, userId: number, ip: string) {
    return this.prisma.contact.create({
      data: {
        ...dto,
        createdBy: userId,
        createdIp: ip,
      },
    });
  }

  async findAll(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.contact.findMany({
        where:   { deletedAt: null },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.contact.count({ where: { deletedAt: null } }),
    ]);
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: number) {
    const contact = await this.prisma.contact.findFirst({
      where: { id, deletedAt: null },
    });
    if (!contact) throw new NotFoundException('Contacto no encontrado');
    return contact;
  }

  async update(id: number, dto: UpdateContactDto, userId: number, ip: string) {
    await this.findOne(id);
    return this.prisma.contact.update({
      where: { id },
      data: {
        ...dto,
        updatedBy: userId,
        updatedIp: ip,
      },
    });
  }

  async remove(id: number, userId: number, ip: string) {
    await this.findOne(id);
    // Soft delete — no borra el registro, solo marca deletedAt
    return this.prisma.contact.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedBy: userId,
        updatedIp: ip,
      },
    });
  }
}