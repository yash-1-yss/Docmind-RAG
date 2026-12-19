import apiClient from './client'

/**
 * POST /api/v1/chat/query
 * Body: { question, documentId?, topK?, minSimilarity?, conversationId? }
 * Returns ApiResponse<ChatResponseDto>:
 *   { answer, conversationId, citations: [...], responseTimeMs }
 */
export async function queryChat({
  question,
  documentId = null,
  conversationId = null,
  topK = null,
  minSimilarity = null,
}) {
  const payload = { question }
  if (documentId) payload.documentId = documentId
  if (conversationId) payload.conversationId = conversationId
  if (topK !== null && topK !== undefined) payload.topK = topK
  if (minSimilarity !== null && minSimilarity !== undefined) {
    payload.minSimilarity = minSimilarity
  }

  const { data } = await apiClient.post('/api/v1/chat/query', payload)
  return data?.data ?? null
}

/**
 * POST /api/v1/chat/search/similarity
 * Body: { query, documentId?, topK?, similaritySearch? }
 * Returns ApiResponse<SearchResultDto>
 */
export async function searchSimilarity({
  query,
  documentId = null,
  topK = 5,
  similaritySearch = null,
}) {
  const payload = { query, topK }
  if (documentId) payload.documentId = documentId
  if (similaritySearch !== null && similaritySearch !== undefined) {
    payload.similaritySearch = similaritySearch
  }

  const { data } = await apiClient.post('/api/v1/chat/search/similarity', payload)
  return data?.data ?? null
}

