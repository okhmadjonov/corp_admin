import { api } from './client'
import type { Page } from '@/types/common'
import type { DownloadRequest, DownloadStatus } from '@/types/downloads'

export interface DownloadListParams {
  limit: number
  offset: number
  status?: DownloadStatus
  q?: string
}

export const downloadsApi = {
  list: (params: DownloadListParams) =>
    api.get<Page<DownloadRequest>>('/admin/download-requests', { params }).then((r) => r.data),
  /** ruxsat berish yoki rad etish (ruxsatni keyin bekor qilish ham shu: rejected) */
  decide: (id: number, status: 'approved' | 'rejected') =>
    api.put<DownloadRequest>(`/admin/download-requests/${id}`, { status }).then((r) => r.data),
}
