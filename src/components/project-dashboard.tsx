"use client";

import { useState, useEffect, useTransition } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  getProjectById,
  updateProject,
} from '@/lib/actions';
import { projectSchema, ProjectSchema } from '@/lib/schema';
import { AccountManager, ProjectStatus, ProjectType, type Project } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { useToast } from '@/hooks/use-toast';
import {
  Briefcase,
  CalendarIcon,
  ChevronDown,
  Clock,
  Code,
  FileCheck,
  FileClock,
  Gauge,
  Hourglass,
  PiggyBank,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Loader } from './ui/loader';

type ProjectListItem = {
  id: string;
  name: string;
};

export default function ProjectDashboard({
  projects,
  initialProjectId,
}: {
  projects: ProjectListItem[];
  initialProjectId?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(
    initialProjectId
  );
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<ProjectSchema>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: '',
      projectCode: '',
      projectType: undefined,
      startDate: undefined,
      technicalHours: 0,
      consumedTechHours: 0,
      pmHours: 0,
      consumedPmHours: 0,
      endDate: null,
      warrantyMonths: 0,
      status: undefined,
      nextBillingDate: null,
      accountManager: undefined,
    },
  });

  const { watch, control } = form;

  const technicalHours = watch('technicalHours') || 0;
  const consumedTechHours = watch('consumedTechHours') || 0;
  const pmHours = watch('pmHours') || 0;
  const consumedPmHours = watch('consumedPmHours') || 0;

  const remainingTechHours = technicalHours - consumedTechHours;
  const remainingPmHours = pmHours - consumedPmHours;
  const totalContractedHours = technicalHours + pmHours;
  const totalRemainingHours = remainingTechHours + remainingPmHours;

  useEffect(() => {
    const projectIdFromUrl = searchParams.get('projectId');
    if (projectIdFromUrl) {
      setSelectedProjectId(projectIdFromUrl);
    }
  }, [searchParams]);

  useEffect(() => {
    if (selectedProjectId) {
      setIsLoading(true);
      getProjectById(selectedProjectId)
        .then((data) => {
          if (data) {
            setProject(data);
            form.reset({
              ...data,
              endDate: data.endDate ? new Date(data.endDate) : null,
              startDate: new Date(data.startDate),
              nextBillingDate: data.nextBillingDate ? new Date(data.nextBillingDate) : null,
            });
          }
        })
        .catch(() => {
          toast({
            variant: "destructive",
            title: "Error",
            description: "No se pudieron cargar los datos del proyecto.",
          });
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setProject(null);
      form.reset();
    }
  }, [selectedProjectId, form, toast]);

  const handleProjectChange = (projectId: string) => {
    router.push(`/?projectId=${projectId}`);
  };

  const onSubmit = (data: ProjectSchema) => {
    if (!selectedProjectId) return;
    startTransition(async () => {
      const result = await updateProject(selectedProjectId, data);
      if (result.success) {
        toast({
          title: "Proyecto actualizado",
          description: "Los datos del proyecto se han guardado correctamente.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Error al actualizar",
          description: result.message,
        });
      }
    });
  };
  
  const statusColors = {
    GREEN: 'bg-green-100 text-green-800 border-green-200',
    AMBER: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    RED: 'bg-red-100 text-red-800 border-red-200',
  };

  return (
    <div className="container mx-auto space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
          <Briefcase className="h-8 w-8" />
          Project Flow
        </h1>
        <div className="w-full sm:w-72">
          <Select onValueChange={handleProjectChange} value={selectedProjectId}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Seleccionar un proyecto..." />
            </SelectTrigger>
            <SelectContent>
              {projects.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </header>

      {isLoading && (
        <div className="flex justify-center items-center py-20">
          <Loader className="h-12 w-12" />
        </div>
      )}

      {!isLoading && project && (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Detalles del Proyecto</CardTitle>
              <CardDescription>
                Visualiza y edita la información del proyecto seleccionado.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name" className='flex items-center gap-2'><FileCheck size={16}/> Nombre del Proyecto</Label>
                <Input id="name" {...form.register('name')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="projectCode" className='flex items-center gap-2'><Code size={16}/> Código</Label>
                <Input id="projectCode" {...form.register('projectCode')} />
              </div>
              <div className="space-y-2">
                <Label className='flex items-center gap-2'><Gauge size={16}/> Estado (Red & Amber)</Label>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Estado" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.values(ProjectStatus).map((status) => (
                          <SelectItem key={status} value={status}>
                             <div className="flex items-center gap-2">
                                <span className={cn('h-2 w-2 rounded-full', status === 'GREEN' && 'bg-green-500', status === 'AMBER' && 'bg-yellow-500', status === 'RED' && 'bg-red-500')} />
                                {status.charAt(0) + status.slice(1).toLowerCase()}
                             </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label className='flex items-center gap-2'><Briefcase size={16}/> Tipo de Proyecto</Label>
                <Controller
                  name="projectType"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger><SelectValue placeholder="Tipo" /></SelectTrigger>
                      <SelectContent>
                        {Object.values(ProjectType).map((type) => (
                          <SelectItem key={type} value={type}>{type.replace('_', ' ').toLowerCase()}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label className='flex items-center gap-2'><User size={16}/> Account Manager</Label>
                 <Controller
                  name="accountManager"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger><SelectValue placeholder="AM" /></SelectTrigger>
                      <SelectContent>
                        {Object.values(AccountManager).map((am) => (
                          <SelectItem key={am} value={am}>{am.replace('_', ' ')}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="warrantyMonths" className='flex items-center gap-2'><ShieldCheck size={16}/> Garantía (meses)</Label>
                <Input id="warrantyMonths" type="number" {...form.register('warrantyMonths', { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label className='flex items-center gap-2'><CalendarIcon size={16}/> Fecha de Inicio</Label>
                <Controller
                  name="startDate"
                  control={control}
                  render={({ field }) => (
                     <Popover>
                        <PopoverTrigger asChild>
                          <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? format(field.value, "PPP", { locale: es }) : <span>Elige una fecha</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                        </PopoverContent>
                      </Popover>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label className='flex items-center gap-2'><FileClock size={16}/> Fecha de Fin</Label>
                <Controller
                  name="endDate"
                  control={control}
                  render={({ field }) => (
                     <Popover>
                        <PopoverTrigger asChild>
                          <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? format(field.value, "PPP", { locale: es }) : <span>Elige una fecha</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar mode="single" selected={field.value ?? undefined} onSelect={field.onChange} initialFocus />
                        </PopoverContent>
                      </Popover>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label className='flex items-center gap-2'><PiggyBank size={16}/> Próxima Facturación</Label>
                <Controller
                  name="nextBillingDate"
                  control={control}
                  render={({ field }) => (
                     <Popover>
                        <PopoverTrigger asChild>
                          <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? format(field.value, "PPP", { locale: es }) : <span>Elige una fecha</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar mode="single" selected={field.value ?? undefined} onSelect={field.onChange} initialFocus />
                        </PopoverContent>
                      </Popover>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Clock size={20}/> Horas Técnicas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="technicalHours">Contratadas</Label>
                        <Input id="technicalHours" type="number" {...form.register('technicalHours', { valueAsNumber: true })} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="consumedTechHours">Consumidas</Label>
                        <Input id="consumedTechHours" type="number" {...form.register('consumedTechHours', { valueAsNumber: true })} />
                    </div>
                 </div>
                 <div className='p-4 bg-muted/50 rounded-lg text-center'>
                    <p className='text-sm text-muted-foreground'>Horas Restantes</p>
                    <p className='text-2xl font-bold text-primary'>{remainingTechHours}</p>
                 </div>
              </CardContent>
            </Card>
             <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Hourglass size={20}/> Horas de PM</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="pmHours">Contratadas</Label>
                        <Input id="pmHours" type="number" {...form.register('pmHours', { valueAsNumber: true })} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="consumedPmHours">Consumidas</Label>
                        <Input id="consumedPmHours" type="number" {...form.register('consumedPmHours', { valueAsNumber: true })} />
                    </div>
                 </div>
                 <div className='p-4 bg-muted/50 rounded-lg text-center'>
                    <p className='text-sm text-muted-foreground'>Horas Restantes</p>
                    <p className='text-2xl font-bold text-primary'>{remainingPmHours}</p>
                 </div>
              </CardContent>
            </Card>
          </div>
          
           <Card className="bg-primary/5">
                <CardHeader>
                    <CardTitle>Resumen General</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div className="p-4 rounded-lg bg-background">
                        <p className="text-sm text-muted-foreground">Total Contratado</p>
                        <p className="text-2xl font-bold">{totalContractedHours}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-background">
                        <p className="text-sm text-muted-foreground">Total Consumido</p>
                        <p className="text-2xl font-bold">{consumedTechHours + consumedPmHours}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-background">
                        <p className="text-sm text-muted-foreground">Total Restante</p>
                        <p className="text-2xl font-bold text-primary">{totalRemainingHours}</p>
                    </div>
                     <div className="p-4 rounded-lg bg-background">
                        <p className="text-sm text-muted-foreground">Estado</p>
                        <Badge variant="outline" className={cn('text-lg', statusColors[form.getValues('status')])}>
                            {form.getValues('status')}
                        </Badge>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={isPending} className="w-full sm:w-auto ml-auto">
                        {isPending ? <Loader className="mr-2" /> : <Save className="mr-2" />}
                        Guardar Cambios
                    </Button>
                </CardFooter>
            </Card>

        </form>
      )}

      {!isLoading && !project && (
        <div className="text-center py-20">
          <p className="text-muted-foreground">
            Por favor, selecciona un proyecto para ver sus detalles.
          </p>
        </div>
      )}
    </div>
  );
}
