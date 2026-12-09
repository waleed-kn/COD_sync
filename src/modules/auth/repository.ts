import { prisma } from "@/shared/db/prisma";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
}

export interface UserWithPassword extends PublicUser {
  passwordHash: string;
}

export interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
}

export async function findUserByEmail(
  email: string
): Promise<UserWithPassword | null> {
  return prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true,
    },
  });
}

export async function createUser(data: CreateUserData): Promise<PublicUser> {
  return prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });
}
