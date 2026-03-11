import ProjectDashboard from '@/components/project-dashboard';
import { getProjects } from '@/lib/actions';
import { Suspense } from 'react';

export default async function Home({
  searchParams,
}: {
  searchParams?: {
    projectId?: string;
  };
}) {
  const projects = await getProjects();
  const projectId = searchParams?.projectId;

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <Suspense fallback={<div>Loading projects...</div>}>
        <ProjectDashboard projects={projects} initialProjectId={projectId} />
      </Suspense>
    </main>
  );
}
