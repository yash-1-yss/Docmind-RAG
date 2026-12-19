import { useEffect, useState } from 'react'
import {
  AlertCircle,
  Calendar,
  Check,
  Copy,
  Database,
  FileText,
  FileType,
  HardDrive,
  Hash,
  Layers,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react'
import { extractErrorMessage } from '../api/client'
import { getDocumentById } from '../api/documents'
import { formatDateTime, formatFileSize } from '../utils/format'

const STATUS_BADGE = {
  INDEXED: {
    label: 'Indexed',
    className: 'border-success-border bg-success-soft text-success-text',
    dot: 'bg-success-dot',
  },
  PROCESSING: {
    label: 'Processing',
    className: 'border-line bg-elevated-strong text-warning-text',
    dot: 'bg-warning-dot animate-pulse',
  },
  UPLOADING: {
    label: 'Uploading',
    className: 'border-accent-border bg-accent-soft text-accent-text',
    dot: 'bg-accent animate-pulse',
  },
  FAILED: {
    label: 'Failed',
    className: 'border-danger-border bg-danger-soft text-danger-text',
    dot: 'bg-danger-dot',
  },
}

function DetailTile({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-line bg-elevated-soft px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-content-faint">
        <Icon size={12} />
        <span>{label}</span>
      </div>
      <div className="mt-1 truncate text-sm font-semibold text-content">
        {value ?? '—'}
      </div>
    </div>
  )
}

export default function DocumentDetailsModal({ documentId, onClose }) {
  const [doc, setDoc] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copiedId, setCopiedId] = useState(false)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    if (!documentId) return
    let active = true

    async function fetchDetails() {
      setLoading(true)
      setError('')
      try {
        const data = await getDocumentById(documentId)
        if (active) {
          setDoc(data)
        }
      } catch (err) {
        if (active && err?.response?.status !== 401) {
          setError(
            extractErrorMessage(err, 'Failed to load document details.'),
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchDetails()
    return () => {
      active = false
    }
  }, [documentId, retryCount])

  useEffect(() => {
    if (!documentId) return
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [documentId, onClose])

  if (!documentId) return null

  const fileName = doc?.filename || doc?.fileName || 'Document details'
  const chunkCount = doc?.totalChunks ?? doc?.chunksCreated
  const statusInfo = STATUS_BADGE[doc?.status] || {
    label: doc?.status || 'Unknown',
    className: 'border-line bg-elevated-strong text-content-muted',
    dot: 'bg-content-faint',
  }

  async function handleCopyId() {
    const idToCopy = doc?.id || documentId
    if (!idToCopy) return
    try {
      await navigator.clipboard.writeText(idToCopy)
      setCopiedId(true)
      setTimeout(() => setCopiedId(false), 1800)
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="document-details-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-backdrop p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-elevated text-content"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-text ring-1 ring-inset ring-accent-border">
              <FileText size={18} />
            </div>
            <div className="min-w-0">
              <h2
                id="document-details-title"
                title={fileName}
                className="truncate text-sm font-semibold text-content"
              >
                {loading ? 'Loading document…' : fileName}
              </h2>
              <p className="mt-0.5 text-xs text-content-faint">
                Indexed document metadata
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close document details"
            className="rounded-lg p-1.5 text-content-faint transition hover:bg-elevated-strong hover:text-content"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5">
          {loading ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs text-content-muted">
                <Loader2 size={14} className="animate-spin text-accent-text" />
                <span>Fetching metadata from server…</span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-16 animate-pulse rounded-xl bg-elevated-strong"
                  />
                ))}
              </div>
              <div className="h-12 animate-pulse rounded-xl bg-elevated-strong" />
              <div className="h-10 animate-pulse rounded-xl bg-elevated-strong" />
            </div>
          ) : error ? (
            <div className="space-y-4">
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-soft px-3.5 py-3 text-sm text-danger-text"
              >
                <AlertCircle
                  size={16}
                  className="mt-0.5 shrink-0 text-danger-dot"
                />
                <span>{error}</span>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRetryCount((c) => c + 1)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated-soft px-3 py-1.5 text-xs font-medium text-content-secondary transition hover:bg-elevated-strong hover:text-content"
                >
                  <RefreshCw size={12} />
                  <span>Retry</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-accent-fg transition hover:bg-accent-hover"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Status & Content Type row */}
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusInfo.className}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`} />
                  {statusInfo.label}
                </span>

                {doc?.contentType && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-elevated-strong px-2.5 py-1 text-xs font-medium text-content-secondary">
                    <FileType size={12} className="text-content-faint" />
                    {doc.contentType}
                  </span>
                )}
              </div>

              {/* Metrics grid */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <DetailTile
                  icon={HardDrive}
                  label="File size"
                  value={
                    doc?.fileSize != null ? formatFileSize(doc.fileSize) : null
                  }
                />
                <DetailTile
                  icon={Layers}
                  label="Pages"
                  value={doc?.totalPages != null ? doc.totalPages : null}
                />
                <DetailTile
                  icon={Database}
                  label="Chunks"
                  value={chunkCount != null ? chunkCount : null}
                />
              </div>

              {/* Document ID with copy button */}
              <div className="rounded-xl border border-line bg-elevated-soft px-3 py-2.5">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-content-faint">
                  <Hash size={12} />
                  <span>Document ID</span>
                </div>
                <div className="flex items-center gap-2">
                  <code className="min-w-0 flex-1 truncate rounded-md bg-code-block px-2 py-1 font-mono text-[11.5px] text-content-secondary">
                    {doc?.id || documentId}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyId}
                    aria-label="Copy document ID"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line bg-elevated px-2.5 py-1 text-[11px] font-medium text-content-secondary transition hover:border-line-strong hover:text-content"
                  >
                    {copiedId ? (
                      <>
                        <Check size={12} className="text-success-text" />
                        <span className="text-success-text">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Timestamps */}
              {(doc?.createdAt || doc?.updatedAt) && (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {doc?.createdAt && (
                    <div className="rounded-xl border border-line bg-elevated-soft px-3 py-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-content-faint">
                        <Calendar size={12} />
                        <span>Uploaded</span>
                      </div>
                      <div className="mt-1 text-xs font-medium text-content-secondary">
                        {formatDateTime(doc.createdAt)}
                      </div>
                    </div>
                  )}
                  {doc?.updatedAt && (
                    <div className="rounded-xl border border-line bg-elevated-soft px-3 py-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-content-faint">
                        <Calendar size={12} />
                        <span>Last updated</span>
                      </div>
                      <div className="mt-1 text-xs font-medium text-content-secondary">
                        {formatDateTime(doc.updatedAt)}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Error message (if FAILED) */}
              {doc?.status === 'FAILED' && doc?.errorMessage && (
                <div className="flex items-start gap-2 rounded-xl border border-danger-border bg-danger-soft px-3 py-2.5 text-xs text-danger-text">
                  <AlertCircle
                    size={14}
                    className="mt-0.5 shrink-0 text-danger-dot"
                  />
                  <span>{doc.errorMessage}</span>
                </div>
              )}

              {/* Optional backend message */}
              {doc?.message && (
                <p className="text-xs text-content-muted">{doc.message}</p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {!error && (
          <div className="flex justify-end border-t border-line bg-canvas/40 px-5 py-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-line bg-elevated px-3.5 py-1.5 text-xs font-medium text-content-secondary transition hover:border-line-strong hover:text-content"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

