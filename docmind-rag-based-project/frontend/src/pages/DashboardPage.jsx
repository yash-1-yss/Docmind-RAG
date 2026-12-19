import { useCallback, useEffect, useMemo, useState } from 'react'
import { queryChat } from '../api/chat'
import { extractErrorMessage } from '../api/client'
import {
  deleteDocument,
  getUserDocuments,
  uploadDocument,
} from '../api/documents'
import ChatWorkspace from '../components/ChatWorkspace'
import DocumentDetailsModal from '../components/DocumentDetailsModal'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../context/AuthContext'
import { generateConversationId } from '../utils/format'

const RAG_SETTINGS_KEY = 'docmind-rag-settings'
const DEFAULT_RAG_SETTINGS = {
  topK: 5,
  minSimilarity: 0.5,
}

function readStoredRagSettings() {
  try {
    const raw = localStorage.getItem(RAG_SETTINGS_KEY)
    if (!raw) return DEFAULT_RAG_SETTINGS
    const parsed = JSON.parse(raw)
    const topK = Number.isFinite(Number(parsed?.topK))
      ? Math.min(15, Math.max(1, Math.round(Number(parsed.topK))))
      : DEFAULT_RAG_SETTINGS.topK
    const minSimilarity = Number.isFinite(Number(parsed?.minSimilarity))
      ? Math.min(
          1,
          Math.max(0, Math.round(Number(parsed.minSimilarity) * 20) / 20),
        )
      : DEFAULT_RAG_SETTINGS.minSimilarity
    return { topK, minSimilarity }
  } catch {
    return DEFAULT_RAG_SETTINGS
  }
}

export default function DashboardPage() {
  const { user, logout } = useAuth()

  const [documents, setDocuments] = useState([])
  const [loadingDocs, setLoadingDocs] = useState(true)
  const [docsError, setDocsError] = useState('')

  const [selectedDocId, setSelectedDocId] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadError, setUploadError] = useState('')
  const [deletingDocId, setDeletingDocId] = useState(null)
  const [detailsDocId, setDetailsDocId] = useState(null)

  const [ragSettings, setRagSettings] = useState(() => readStoredRagSettings())

  useEffect(() => {
    try {
      localStorage.setItem(RAG_SETTINGS_KEY, JSON.stringify(ragSettings))
    } catch {
      // localStorage unavailable
    }
  }, [ragSettings])

  const [conversationId, setConversationId] = useState(() =>
    generateConversationId(),
  )
  const [messages, setMessages] = useState([])
  const [sending, setSending] = useState(false)

  const fetchDocuments = useCallback(async () => {
    setLoadingDocs(true)
    setDocsError('')
    try {
      const list = await getUserDocuments()
      setDocuments(Array.isArray(list) ? list : [])
    } catch (err) {
      if (err?.response?.status !== 401) {
        setDocsError(extractErrorMessage(err, 'Failed to load documents.'))
      }
    } finally {
      setLoadingDocs(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    async function loadInitialDocuments() {
      try {
        const list = await getUserDocuments()
        if (active) {
          setDocuments(Array.isArray(list) ? list : [])
          setDocsError('')
        }
      } catch (err) {
        if (active && err?.response?.status !== 401) {
          setDocsError(extractErrorMessage(err, 'Failed to load documents.'))
        }
      } finally {
        if (active) {
          setLoadingDocs(false)
        }
      }
    }

    loadInitialDocuments()
    return () => {
      active = false
    }
  }, [])

  const selectedDocument = useMemo(
    () => documents.find((doc) => doc.id === selectedDocId) || null,
    [documents, selectedDocId],
  )

  const hasIndexedDocs = useMemo(
    () => documents.some((doc) => doc.status === 'INDEXED'),
    [documents],
  )

  const handleUploadFile = useCallback(
    async (file) => {
      setUploading(true)
      setUploadProgress(0)
      setUploadError('')
      try {
        const uploaded = await uploadDocument(file, (percent) => {
          setUploadProgress(percent)
        })
        await fetchDocuments()
        if (uploaded?.id) {
          setSelectedDocId(uploaded.id)
        }
      } catch (err) {
        if (err?.response?.status !== 401) {
          setUploadError(
            extractErrorMessage(err, 'Failed to upload and index document.'),
          )
        }
      } finally {
        setUploading(false)
        setUploadProgress(0)
      }
    },
    [fetchDocuments],
  )

  const handleDeleteDoc = useCallback(
    async (docId) => {
      setDeletingDocId(docId)
      setDocsError('')
      try {
        await deleteDocument(docId)
        setDocuments((prev) => prev.filter((d) => d.id !== docId))
        if (selectedDocId === docId) {
          setSelectedDocId(null)
        }
      } catch (err) {
        if (err?.response?.status !== 401) {
          setDocsError(extractErrorMessage(err, 'Failed to delete document.'))
        }
      } finally {
        setDeletingDocId(null)
      }
    },
    [selectedDocId],
  )

  const handleNewChat = useCallback(() => {
    setMessages([])
    setConversationId(generateConversationId())
    setSidebarOpen(false)
  }, [])

  const handleSendMessage = useCallback(
    async (question) => {
      const userMessage = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role: 'user',
        content: question,
      }

      setMessages((prev) => [...prev, userMessage])
      setSending(true)

      try {
        const response = await queryChat({
          question,
          documentId: selectedDocId,
          conversationId,
          topK: ragSettings.topK,
          minSimilarity: ragSettings.minSimilarity,
        })

        if (response?.conversationId) {
          setConversationId(response.conversationId)
        }

        const assistantMessage = {
          id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role: 'assistant',
          content:
            response?.answer || 'No answer was returned by the server.',
          citations: Array.isArray(response?.citations)
            ? response.citations
            : [],
          responseTimeMs: response?.responseTimeMs ?? null,
        }

        setMessages((prev) => [...prev, assistantMessage])
      } catch (err) {
        if (err?.response?.status === 401) return

        const errorMessage = {
          id: `error-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role: 'assistant',
          isError: true,
          content: extractErrorMessage(
            err,
            'Failed to get an answer from the server. Please try again.',
          ),
          citations: [],
        }

        setMessages((prev) => [...prev, errorMessage])
      } finally {
        setSending(false)
      }
    },
    [selectedDocId, conversationId, ragSettings],
  )

  const handleChangeTopK = useCallback((nextTopK) => {
    setRagSettings((prev) => ({ ...prev, topK: nextTopK }))
  }, [])

  const handleChangeMinSimilarity = useCallback((nextMinSimilarity) => {
    setRagSettings((prev) => ({ ...prev, minSimilarity: nextMinSimilarity }))
  }, [])

  const handleResetRagSettings = useCallback(() => {
    setRagSettings(DEFAULT_RAG_SETTINGS)
  }, [])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-canvas text-content">
      <Sidebar
        user={user}
        documents={documents}
        loadingDocs={loadingDocs}
        docsError={docsError}
        selectedDocId={selectedDocId}
        onSelectDoc={setSelectedDocId}
        onUploadFile={handleUploadFile}
        uploading={uploading}
        uploadProgress={uploadProgress}
        uploadError={uploadError}
        onClearUploadError={() => setUploadError('')}
        onDeleteDoc={handleDeleteDoc}
        onInspectDoc={setDetailsDocId}
        deletingDocId={deletingDocId}
        onRefreshDocs={fetchDocuments}
        onNewChat={handleNewChat}
        onLogout={logout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <ChatWorkspace
        messages={messages}
        sending={sending}
        onSendMessage={handleSendMessage}
        selectedDocument={selectedDocument}
        onClearSelectedDoc={() => setSelectedDocId(null)}
        conversationId={conversationId}
        onNewChat={handleNewChat}
        onOpenSidebar={() => setSidebarOpen(true)}
        hasIndexedDocs={hasIndexedDocs}
        topK={ragSettings.topK}
        minSimilarity={ragSettings.minSimilarity}
        onChangeTopK={handleChangeTopK}
        onChangeMinSimilarity={handleChangeMinSimilarity}
        onResetRagSettings={handleResetRagSettings}
      />

      {detailsDocId && (
        <DocumentDetailsModal
          documentId={detailsDocId}
          onClose={() => setDetailsDocId(null)}
        />
      )}
    </div>
  )
}
