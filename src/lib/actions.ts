"use server";

import { revalidatePath } from 'next/cache';
import { prisma } from './db';
import { projectSchema, ProjectSchema } from './schema';

export async function getProjects() {
  try {
    const projects = await prisma.project.findMany({
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
    return projects;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch projects.');
  }
}

export async function getProjectById(id: string) {
  try {
    const project = await prisma.project.findUnique({
      where: { id },
    });
    return project;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch project.');
  }
}

export async function updateProject(id: string, data: ProjectSchema) {
  const validatedFields = projectSchema.safeParse(data);

  if (!validatedFields.success) {
    return {
      success: false,
      message: 'Error de validación. Por favor, revisa los campos.',
    };
  }
  
  try {
    await prisma.project.update({
      where: { id },
      data: {
        ...validatedFields.data,
      },
    });

    revalidatePath('/');
    return {
      success: true,
      message: 'Proyecto actualizado correctamente.',
    };
  } catch (error) {
    console.error('Database Error:', error);
    return {
      success: false,
      message: 'Error de base de datos: No se pudo actualizar el proyecto.',
    };
  }
}
