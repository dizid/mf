import { notFound } from 'next/navigation'
import { db, projects } from '@/lib/db'
import { eq } from 'drizzle-orm'
import { AIEvaluationFlow } from '@/components/AIEvaluationFlow'
import { DataUnavailable } from '@/components/DataUnavailable'
import { isUuid } from '@/lib/ids'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ id: string }>
}

async function loadProject(id: string) {
  try {
    return await db
      .select()
      .from(projects)
      .where(eq(projects.id, id))
      .limit(1)
      .then(rows => rows[0])
  } catch (error) {
    console.error('AI evaluate page: could not load the project from the database', error)
    return null
  }
}

export default async function AIEvaluatePage({ params }: Props) {
  const { id } = await params

  if (!isUuid(id)) {
    notFound()
  }

  const project = await loadProject(id)

  // null = database unreachable, undefined = no such project
  if (project === null) {
    return (
      <div className="p-4 pb-24">
        <DataUnavailable retryHref={`/projects/${id}/ai-evaluate`} />
      </div>
    )
  }

  if (!project) {
    notFound()
  }

  return (
    <AIEvaluationFlow
      projectId={id}
      projectName={project.name}
    />
  )
}
