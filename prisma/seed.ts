import { PrismaClient, ProjectType, ProjectStatus, AccountManager } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log(`Start seeding ...`)

  const projectsData = [
    {
      name: 'Plataforma E-commerce',
      projectCode: 'ECO-001',
      projectType: ProjectType.CERRADO,
      startDate: new Date('2023-01-15'),
      technicalHours: 500,
      consumedTechHours: 250,
      pmHours: 80,
      consumedPmHours: 40,
      endDate: new Date('2023-09-15'),
      warrantyMonths: 6,
      status: ProjectStatus.GREEN,
      nextBillingDate: new Date('2023-08-01'),
      accountManager: AccountManager.ANA_GARCIA,
    },
    {
      name: 'App Móvil de Fitness',
      projectCode: 'FIT-002',
      projectType: ProjectType.BOLSA_DE_HORAS,
      startDate: new Date('2023-03-01'),
      technicalHours: 300,
      consumedTechHours: 100,
      pmHours: 50,
      consumedPmHours: 20,
      endDate: null,
      warrantyMonths: 0,
      status: ProjectStatus.GREEN,
      nextBillingDate: new Date('2023-09-01'),
      accountManager: AccountManager.CARLOS_RODRIGUEZ,
    },
    {
      name: 'Sistema de Gestión Interna',
      projectCode: 'SGI-003',
      projectType: ProjectType.CERRADO,
      startDate: new Date('2022-11-10'),
      technicalHours: 800,
      consumedTechHours: 750,
      pmHours: 120,
      consumedPmHours: 115,
      endDate: new Date('2023-10-30'),
      warrantyMonths: 12,
      status: ProjectStatus.AMBER,
      nextBillingDate: new Date('2023-07-15'),
      accountManager: AccountManager.SOFIA_MARTINEZ,
    },
    {
      name: 'Mantenimiento Web Corporativa',
      projectCode: 'MWC-004',
      projectType: ProjectType.BOLSA_DE_HORAS,
      startDate: new Date('2023-05-20'),
      technicalHours: 100,
      consumedTechHours: 80,
      pmHours: 20,
      consumedPmHours: 18,
      endDate: null,
      warrantyMonths: 0,
      status: ProjectStatus.RED,
      nextBillingDate: new Date('2023-08-20'),
      accountManager: AccountManager.DAVID_LOPEZ,
    },
  ]

  for (const p of projectsData) {
    const project = await prisma.project.create({
      data: p,
    })
    console.log(`Created project with id: ${project.id}`)
  }
  console.log(`Seeding finished.`)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
