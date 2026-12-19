import apiClient from './client'

/**
 * GET /api/v1/documents/user
 * Returns ApiResponse<List<DocumentMetadataDto>>
 */
export async function getUserDocuments() {
  const { data } = await apiClient.get('/api/v1/documents/user')
  return data?.data ?? []
}

/**
 * POST /api/v1/documents/upload (multipart/form-data, param: "file")
 * Returns ApiResponse<DocumentResponseDto>
 */
export async function uploadDocument(file, onUploadProgress) {
  const formData = new FormData()
  formData.append('file', file)

  const { data } = await apiClient.post('/api/v1/documents/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onUploadProgress && progressEvent.total) {
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total,
        )
        onUploadProgress(percent)
      }
    },
  })

  return data?.data ?? null
}

/**
 * GET /api/v1/documents/{id}
 * Returns ApiResponse<DocumentMetadataDto>
 */
export async function getDocumentById(id) {
  const { data } = await apiClient.get(`/api/v1/documents/${id}`)
  return data?.data ?? null
}

/**
 * DELETE /api/v1/documents/{id}
 * Returns ApiResponse<Void>
 */
export async function deleteDocument(id) {
  const { data } = await apiClient.delete(`/api/v1/documents/${id}`)
  return data
}

