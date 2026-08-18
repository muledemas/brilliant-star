import { prisma } from "@/lib/db";

export interface ChildRecord {
  id: string;
  name: string;
  dateOfBirth: Date;
  healthNote: string;
  centerId: string;
  parentId: string;
}

export interface ChildRepository {
  findById(id: string): Promise<ChildRecord | null>;
  findByCenterId(centerId: string): Promise<ChildRecord[]>;
  findByParentId(parentId: string): Promise<ChildRecord | null>;
}

export const prismaChildRepository: ChildRepository = {
  findById(id) {
    return prisma.child.findUnique({ where: { id } });
  },
  findByCenterId(centerId) {
    return prisma.child.findMany({
      where: { centerId },
      orderBy: { name: "asc" },
    });
  },
  findByParentId(parentId) {
    return prisma.child.findUnique({ where: { parentId } });
  },
};
