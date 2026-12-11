import { prisma } from "@/shared/db/prisma";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
}

export interface UserProfile extends PublicUser {
  createdAt: Date;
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

export async function findUserById(id: string): Promise<UserProfile | null> {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });
}

export async function findUserPasswordById(
  id: string
): Promise<{ id: string; passwordHash: string } | null> {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      passwordHash: true,
    },
  });
}

export async function updateUserName(
  id: string,
  name: string
): Promise<PublicUser> {
  return prisma.user.update({
    where: { id },
    data: { name },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });
}

export async function updateUserPassword(
  id: string,
  passwordHash: string
): Promise<void> {
  await prisma.user.update({
    where: { id },
    data: { passwordHash },
  });
}

export async function countAttemptsSince(
  kind: string,
  key: string,
  since: Date
): Promise<number> {
  return prisma.authAttempt.count({
    where: {
      kind,
      key,
      createdAt: { gte: since },
    },
  });
}

export async function addAttempt(kind: string, key: string): Promise<void> {
  await prisma.authAttempt.create({
    data: {
      kind,
      key,
    },
  });
}

export async function clearAttempts(kind: string, key: string): Promise<void> {
  await prisma.authAttempt.deleteMany({
    where: {
      kind,
      key,
    },
  });
}

export async function deleteAttemptsOlderThan(date: Date): Promise<number> {
  const result = await prisma.authAttempt.deleteMany({
    where: {
      createdAt: { lt: date },
    },
  });
  return result.count;
}
