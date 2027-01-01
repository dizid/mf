import { notFound } from 'next/navigation'
import Link from 'next/link'
import { db, evaluations, projects } from '@/lib/db'
import { eq } from 'drizzle-orm'
import { ScoreBreakdown } from '@/components/ScoreBreakdown'
import { RecommendationBadge } from '@/components/RecommendationBadge'
import { CopyForAIButton } from '@/components/CopyForAIButton'
import { formatEvaluationForAI } from '@/lib/export-evaluation'
import { DataUnavailable } from '@/components/DataUnavailable'
import { isUuid } from '@/lib/ids'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ id: string }>
}

/** Evaluation plus its project. Returns null when the database can't be reached. */
async function loadEvaluation(id: string) {
  try {
    const evaluation = await db
      .select()
      .from(evaluations)
      .where(eq(evaluations.id, id))
      .limit(1)
      .then(rows => rows[0])

    const project = evaluation
      ? await db
          .select()
          .from(projects)
          .where(eq(projects.id, evaluation.projectId))
          .limit(1)
          .then(rows => rows[0])
      : undefined

    return { evaluation, project }
  } catch (error) {
    console.error('Evaluation page: could not load the evaluation from the database', error)
    return null
  }
}

export default async function EvaluationDetailPage({ params }: Props) {
  const { id } = await params

  if (!isUuid(id)) {
    notFound()
  }

  const data = await loadEvaluation(id)

  // Database unreachable: show a working page with a retry, not a crash
  if (data === null) {
    return (
      <div className="p-4 pb-24">
        <DataUnavailable retryHref={`/evaluations/${id}`} />
      </div>
    )
  }

  const { evaluation, project } = data

  if (!evaluation) {
    notFound()
  }

  return (
    <div className="p-4">
      {/* Header */}
      <header className="mb-6">
        <Link
          href={`/projects/${evaluation.projectId}`}
          className="text-primary font-medium mb-2 flex items-center gap-1"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to {project?.name}
        </Link>
        <h1 className="text-heading font-bold text-gray-900">Evaluation</h1>
        <p className="text-body text-gray-600">
          {new Date(evaluation.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </header>

      {/* Recommendation Badge */}
      {evaluation.recommendation && (
        <div className="mb-6">
          <RecommendationBadge recommendation={evaluation.recommendation} size="large" />
        </div>
      )}

      {/* Overall Score */}
      {evaluation.overallScore && (
        <div className="bg-white rounded-xl p-6 mb-6 text-center shadow-sm">
          <div className={`text-5xl font-bold ${
            Number(evaluation.overallScore) >= 7 ? 'text-success' :
            Number(evaluation.overallScore) >= 5 ? 'text-warning' : 'text-danger'
          }`}>
            {Number(evaluation.overallScore).toFixed(1)}
          </div>
          <div className="text-label text-gray-500 mt-1">Overall Score (out of 10)</div>
        </div>
      )}

      {/* Score Breakdown */}
      <ScoreBreakdown evaluation={evaluation} />

      {/* Copy for AI */}
      {project && (
        <div className="mt-6">
          <CopyForAIButton
            content={formatEvaluationForAI(evaluation, project)}
            className="w-full justify-center"
          />
        </div>
      )}
    </div>
  )
}
