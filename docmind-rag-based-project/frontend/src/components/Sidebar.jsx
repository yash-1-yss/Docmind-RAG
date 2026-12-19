import { useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  Check,
  FileText,
  Info,
  Layers,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { formatFileSize } from '../utils/format'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'

const STATUS_META = {
  INDEXED: {
    label: 'Indexed',
    dot: 'bg-success-dot',
    text: 'text-success-text',
  },
  PROCESSING: {
    label: 'Processing',
    dot: 'bg-warning-dot animate-pulse',
    text: 'text-warning-text',
  },
  UPLOADING: {
    label: 'Uploading',
    dot: 'bg-accent animate-pulse',
    text: 'text-accent-text',
  },
  FAILED: {
    label: 'Failed',
    dot: 'bg-danger-dot',
    text: 'text-danger-text',
  },
}

const ACCEPTED_TYPES = '.pdf,.docx,.txt,.md,.csv'
const MAX_SIZE_BYTES = 25 * 1024 * 1024

export default function Sidebar({
  user,
  documents,
  loadingDocs,
  docsError,
  selectedDocId,
  onSelectDoc,
  onUploadFile,
  uploading,
  uploadProgress,
  uploadError,
  onClearUploadError,
  onDeleteDoc,
  onInspectDoc,
  deletingDocId,
  onRefreshDocs,
  onNewChat,
  onLogout,
  isOpen,
  onClose,
}) {
  const fileInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [localValidationError, setLocalValidationError] = useState('')

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return documents
    return documents.filter((doc) =>
      (doc.filename || doc.fileName || '').toLowerCase().includes(q),
    )
  }, [documents, searchQuery])

  const indexedCount = useMemo(
    () => documents.filter((d) => d.status === 'INDEXED').length,
    [documents],
  )

  function handleFileSelected(file) {
    if (!file) return
    setLocalValidationError('')
    onClearUploadError?.()

    if (file.size > MAX_SIZE_BYTES) {
      setLocalValidationError('File exceeds the 25 MB upload limit.')
      return
    }

    onUploadFile(file)
  }

  function handleInputChange(e) {
    const file = e.target.files?.[0]
    handleFileSelected(file)
    e.target.value = ''
  }

  function handleDrop(e) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (uploading) return
    const file = e.dataTransfer.files?.[0]
    handleFileSelected(file)
  }

  function handleDragOver(e) {
    e.preventDefault()
    e.stopPropagation()
    if (!isDragging) setIsDragging(true)
  }

  function handleDragLeave(e) {
    e.preventDefault()
    e.stopPropagation()
    if (e.currentTarget.contains(e.relatedTarget)) return
    setIsDragging(false)
  }

  const displayedUploadError = localValidationError || uploadError

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-backdrop backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[288px] shrink-0 flex-col border-r border-line bg-sidebar transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
          <Logo size="sm" />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onNewChat}
              title="New conversation"
              className="flex items-center gap-1.5 rounded-lg border border-line bg-elevated-soft px-2.5 py-1.5 text-xs font-medium text-content-secondary transition hover:border-line-strong hover:bg-elevated-strong hover:text-content"
            >
              <Plus size={13} />
              <span>New chat</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="rounded-lg p-1.5 text-content-faint transition hover:bg-elevated-strong hover:text-content lg:hidden"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Upload Dropzone */}
        <div className="shrink-0 p-3.5 pb-2">
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES}
            onChange={handleInputChange}
            className="hidden"
            aria-label="Upload document"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`group relative flex w-full flex-col items-center justify-center rounded-xl border border-dashed px-3 py-4 text-center transition ${
              isDragging
                ? 'border-accent bg-accent-soft text-accent-on-soft'
                : 'border-line-strong bg-elevated-soft text-content-muted hover:border-accent-border hover:bg-elevated hover:text-content'
            } disabled:cursor-not-allowed disabled:opacity-75`}
          >
            {uploading ? (
              <>
                <Loader2
                  size={18}
                  className="mb-1.5 animate-spin text-accent-text"
                />
                <span className="text-xs font-medium text-content">
                  {uploadProgress < 100
                    ? `Uploading… ${uploadProgress}%`
                    : 'Indexing embeddings…'}
                </span>
                <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-elevated-strong">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-200"
                    style={{ width: `${Math.max(8, uploadProgress)}%` }}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-elevated-strong text-content-secondary transition group-hover:bg-accent-soft group-hover:text-accent-text">
                  <Upload size={15} />
                </div>
                <span className="text-xs font-medium text-content">
                  Upload PDF or document
                </span>
                <span className="mt-0.5 text-[11px] text-content-faint">
                  Drop file or click · PDF, DOCX, TXT, MD
                </span>
              </>
            )}
          </button>

          {displayedUploadError && (
            <div className="mt-2 flex items-start gap-2 rounded-lg border border-danger-border bg-danger-soft px-2.5 py-2 text-[11px] text-danger-text">
              <AlertCircle
                size={13}
                className="mt-0.5 shrink-0 text-danger-dot"
              />
              <span className="flex-1 leading-snug">{displayedUploadError}</span>
              <button
                type="button"
                onClick={() => {
                  setLocalValidationError('')
                  onClearUploadError?.()
                }}
                aria-label="Dismiss upload error"
                className="text-danger-text/80 hover:text-danger-text"
              >
                <X size={12} />
              </button>
            </div>
          )}
        </div>

        {/* Documents Section Header + Search */}
        <div className="flex shrink-0 items-center justify-between px-4 pb-1.5 pt-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-content-faint">
              Documents
            </span>
            <span className="rounded-full bg-elevated-strong px-1.5 py-0.5 text-[10px] font-medium text-content-muted">
              {indexedCount}
            </span>
          </div>
          <button
            type="button"
            onClick={onRefreshDocs}
            disabled={loadingDocs}
            title="Refresh documents"
            className="rounded-md p-1 text-content-faint transition hover:bg-elevated-strong hover:text-content disabled:opacity-50"
          >
            <RefreshCw size={12} className={loadingDocs ? 'animate-spin' : ''} />
          </button>
        </div>

        {documents.length > 3 && (
          <div className="shrink-0 px-3.5 pb-2">
            <div className="relative">
              <Search
                size={13}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-content-faint"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter documents…"
                className="w-full rounded-lg border border-line bg-input py-1.5 pl-8 pr-7 text-xs text-content placeholder-content-faint outline-none transition focus:border-accent"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear filter"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-content-faint hover:text-content"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Document List */}
        <div className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-3">
          {/* All Documents scope option */}
          <button
            type="button"
            onClick={() => {
              onSelectDoc(null)
              onClose?.()
            }}
            className={`mb-1 flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${
              selectedDocId === null
                ? 'bg-accent-soft text-accent-on-soft ring-1 ring-inset ring-accent-border'
                : 'text-content-muted hover:bg-elevated-strong hover:text-content'
            }`}
          >
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                selectedDocId === null
                  ? 'bg-accent-soft text-accent-text'
                  : 'bg-elevated-strong text-content-muted'
              }`}
            >
              <Layers size={14} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium">All documents</div>
              <div className="text-[11px] text-content-faint">
                Search across {indexedCount}{' '}
                {indexedCount === 1 ? 'indexed file' : 'indexed files'}
              </div>
            </div>
          </button>

          <div className="my-2 border-t border-line" />

          {docsError && (
            <div className="mx-1 mb-2 rounded-lg border border-danger-border bg-danger-soft px-2.5 py-2 text-[11px] text-danger-text">
              {docsError}
            </div>
          )}

          {loadingDocs && documents.length === 0 ? (
            <div className="space-y-1.5 px-1">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-xl bg-elevated-strong"
                />
              ))}
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className="px-3 py-8 text-center">
              <FileText
                size={20}
                className="mx-auto mb-2 text-content-faint opacity-50"
              />
              <p className="text-xs font-medium text-content-muted">
                {documents.length === 0
                  ? 'No documents yet'
                  : 'No matching documents'}
              </p>
              <p className="mt-0.5 text-[11px] text-content-faint">
                {documents.length === 0
                  ? 'Upload a PDF above to start indexing'
                  : 'Try a different search term'}
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {filteredDocuments.map((doc) => {
                const name = doc.filename || doc.fileName || 'Untitled document'
                const isSelected = selectedDocId === doc.id
                const isDeleting = deletingDocId === doc.id
                const isConfirming = confirmDeleteId === doc.id
                const statusInfo = STATUS_META[doc.status] || {
                  label: doc.status || 'Unknown',
                  dot: 'bg-content-faint',
                  text: 'text-content-muted',
                }

                return (
                  <li key={doc.id}>
                    <div
                      className={`group relative flex items-start gap-2.5 rounded-xl px-2.5 py-2 transition ${
                        isSelected
                          ? 'bg-accent-soft ring-1 ring-inset ring-accent-border'
                          : 'hover:bg-elevated-strong'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectDoc(doc.id)
                          onClose?.()
                        }}
                        className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                      >
                        <div
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                            isSelected
                              ? 'bg-accent-soft text-accent-text'
                              : 'bg-elevated-strong text-content-muted group-hover:text-content'
                          }`}
                        >
                          <FileText size={14} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div
                            title={name}
                            className={`truncate text-xs font-medium ${
                              isSelected
                                ? 'text-accent-on-soft'
                                : 'text-content-secondary group-hover:text-content'
                            }`}
                          >
                            {name}
                          </div>

                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-content-faint">
                            <span
                              className={`inline-flex items-center gap-1 ${statusInfo.text}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`}
                              />
                              {statusInfo.label}
                            </span>
                            {doc.totalPages != null && (
                              <span>{doc.totalPages}p</span>
                            )}
                            {doc.totalChunks != null && (
                              <span>{doc.totalChunks} chunks</span>
                            )}
                            {doc.fileSize != null && (
                              <span>{formatFileSize(doc.fileSize)}</span>
                            )}
                          </div>

                          {doc.status === 'FAILED' && doc.errorMessage && (
                            <p className="mt-1 truncate text-[10px] text-danger-text">
                              {doc.errorMessage}
                            </p>
                          )}
                        </div>
                      </button>

                      {/* Delete action / inline confirmation */}
                      <div className="mt-0.5 flex shrink-0 items-center gap-1">
                        {isDeleting ? (
                          <Loader2
                            size={13}
                            className="animate-spin text-content-muted"
                          />
                        ) : isConfirming ? (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setConfirmDeleteId(null)
                                onDeleteDoc(doc.id)
                              }}
                              title="Confirm delete"
                              aria-label={`Confirm delete ${name}`}
                              className="rounded-md bg-danger-soft p-1 text-danger-text transition hover:border-danger-border"
                            >
                              <Check size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setConfirmDeleteId(null)
                              }}
                              title="Cancel delete"
                              aria-label="Cancel delete"
                              className="rounded-md bg-elevated-strong p-1 text-content-muted transition hover:text-content"
                            >
                              <X size={12} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                onInspectDoc?.(doc.id)
                              }}
                              title="Document details"
                              aria-label={`View details for ${name}`}
                              className="rounded-md p-1 text-content-faint opacity-0 transition hover:bg-accent-soft hover:text-accent-text focus:opacity-100 group-hover:opacity-100"
                            >
                              <Info size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setConfirmDeleteId(doc.id)
                              }}
                              title="Delete document"
                              aria-label={`Delete ${name}`}
                              className="rounded-md p-1 text-content-faint opacity-0 transition hover:bg-danger-soft hover:text-danger-text focus:opacity-100 group-hover:opacity-100"
                            >
                              <Trash2 size={13} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Theme Switcher + User Profile Footer */}
        <div className="shrink-0 space-y-2.5 border-t border-line p-3">
          <ThemeToggle variant="segmented" />

          <div className="flex items-center gap-2.5 rounded-xl border border-line bg-elevated-soft px-2.5 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold uppercase text-accent-on-soft ring-1 ring-inset ring-accent-border">
              {(user?.username || 'U').slice(0, 2)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-xs font-medium text-content">
                  {user?.username || 'User'}
                </span>
                {user?.role && (
                  <span className="rounded bg-elevated-strong px-1 py-0.5 text-[9px] font-medium uppercase tracking-wide text-content-muted">
                    {user.role}
                  </span>
                )}
              </div>
              {user?.email && (
                <div className="truncate text-[11px] text-content-faint">
                  {user.email}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg p-1.5 text-content-faint transition hover:bg-danger-soft hover:text-danger-text"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
