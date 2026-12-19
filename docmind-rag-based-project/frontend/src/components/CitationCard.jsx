import { useState } from 'react'
import { ChevronDown, ChevronRight, FileText, Hash } from 'lucide-react'
import { formatSimilarity } from '../utils/format'

export default function CitationCard({ citation, index }) {
  const [expanded, setExpanded] = useState(false)

  const fileName = citation.fileName || 'Unknown document'
  const pageNumber = citation.pageNumber
  const chunkIndex = citation.chunkIndex
  const snippet = citation.snippet || ''
  const similarity = formatSimilarity(citation.similarityScore)

  const scoreTone =
    similarity && similarity.percent >= 75
      ? 'text-success-text bg-success-soft border-success-border'
      : similarity && similarity.percent >= 50
        ? 'text-accent-text bg-accent-soft border-accent-border'
        : 'text-content-secondary bg-elevated-strong border-line-strong'

  const barColor =
    similarity && similarity.percent >= 75
      ? 'bg-success-dot'
      : similarity && similarity.percent >= 50
        ? 'bg-accent'
        : 'bg-content-faint'

  return (
    <div
      className={`overflow-hidden rounded-xl border transition ${
        expanded
          ? 'border-line-strong bg-elevated'
          : 'border-line bg-elevated-soft hover:border-line-strong'
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-center gap-2.5 px-3 py-2 text-left"
      >
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-elevated-strong text-[10px] font-semibold text-content-muted">
          {index + 1}
        </span>

        <FileText size={13} className="shrink-0 text-accent-text" />

        <span
          title={fileName}
          className="min-w-0 flex-1 truncate text-xs font-medium text-content"
        >
          {fileName}
        </span>

        <div className="flex shrink-0 items-center gap-2">
          {pageNumber !== null && pageNumber !== undefined && (
            <span className="rounded-md bg-elevated-strong px-1.5 py-0.5 text-[10px] font-medium text-content-secondary">
              p. {pageNumber}
            </span>
          )}

          {similarity && (
            <span
              title={`Similarity score: ${similarity.decimal}`}
              className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${scoreTone}`}
            >
              {similarity.percent}%
            </span>
          )}

          {expanded ? (
            <ChevronDown size={14} className="text-content-faint" />
          ) : (
            <ChevronRight size={14} className="text-content-faint" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-line bg-canvas/60 px-3 py-2.5">
          {/* Metadata row */}
          <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-content-faint">
            <span className="truncate">
              <strong className="font-medium text-content-muted">
                fileName:
              </strong>{' '}
              {fileName}
            </span>
            {pageNumber !== null && pageNumber !== undefined && (
              <span>
                <strong className="font-medium text-content-muted">
                  pageNumber:
                </strong>{' '}
                {pageNumber}
              </span>
            )}
            {chunkIndex !== null && chunkIndex !== undefined && (
              <span className="inline-flex items-center gap-0.5">
                <Hash size={10} />
                chunk {chunkIndex}
              </span>
            )}
            {similarity && (
              <span className="inline-flex items-center gap-2">
                <span>
                  <strong className="font-medium text-content-muted">
                    similarityScore:
                  </strong>{' '}
                  <span className="font-mono text-content-secondary">
                    {similarity.decimal}
                  </span>
                </span>
                <span className="inline-block h-1.5 w-14 overflow-hidden rounded-full bg-elevated-strong">
                  <span
                    className={`block h-full rounded-full ${barColor}`}
                    style={{ width: `${similarity.percent}%` }}
                  />
                </span>
              </span>
            )}
          </div>

          {/* Snippet */}
          <div className="rounded-lg border border-line bg-code-block p-2.5 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap text-content-secondary">
            {snippet || 'No snippet text available for this citation.'}
          </div>
        </div>
      )}
    </div>
  )
}
