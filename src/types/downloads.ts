export type DownloadStatus = 'pending' | 'approved' | 'rejected'

export interface RequestUser {
  id: number
  login: string
  full_name: string
}

export interface DownloadRequest {
  id: number
  status: DownloadStatus
  created_at: string
  decided_at: string | null
  user: RequestUser
  pattern: {
    id: number
    name: string
    slug: string
    preview_thumb: string | null
  }
  decided_by: RequestUser | null
}
