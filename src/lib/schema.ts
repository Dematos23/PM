import { z } from 'zod';
import { AccountManager, ProjectStatus, ProjectType } from './definitions';

export const projectSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido.'),
  projectCode: z.string().min(1, 'El código es requerido.'),
  projectType: z.nativeEnum(ProjectType),
  startDate: z.date({ required_error: 'La fecha de inicio es requerida.' }),
  technicalHours: z.number().min(0, 'Las horas deben ser un número positivo.'),
  consumedTechHours: z.number().min(0, 'Las horas deben ser un número positivo.'),
  pmHours: z.number().min(0, 'Las horas deben ser un número positivo.'),
  consumedPmHours: z.number().min(0, 'Las horas deben ser un número positivo.'),
  endDate: z.date().nullable(),
  warrantyMonths: z.number().min(0, 'La garantía debe ser un número positivo.'),
  status: z.nativeEnum(ProjectStatus),
  nextBillingDate: z.date().nullable(),
  accountManager: z.nativeEnum(AccountManager),
});

export type ProjectSchema = z.infer<typeof projectSchema>;
