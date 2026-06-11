import axios from 'axios'
import type {
  AdminProfile,
  AdminRole,
  AdminUser,
  Doctor,
  DoctorDetail,
  LoginResponse,
  Paginated,
  Patient,
  PatientDocument,
  VerificationStatus,
} from './types'

const TOKEN_KEY = 'aliveai.admin.token'
const REFRESH_KEY = 'aliveai.admin.refreshToken'
const USER_KEY = 'aliveai.admin.user'

export const baseURL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://aliveai-backend-api-927940582634.us-central1.run.app'

export const api = axios.create({
  baseURL,
  timeout: 20_000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export function saveSession(
  response: LoginResponse,
  remember = true,
): AdminProfile | null {
  const storage = remember ? localStorage : sessionStorage
  const stale = remember ? sessionStorage : localStorage
  ;[TOKEN_KEY, REFRESH_KEY, USER_KEY].forEach((key) => stale.removeItem(key))
  if (response.access_token) storage.setItem(TOKEN_KEY, response.access_token)
  if (response.refresh_token) storage.setItem(REFRESH_KEY, response.refresh_token)
  if (response.user) storage.setItem(USER_KEY, JSON.stringify(response.user))
  return response.user || null
}

export function clearSession() {
  ;[localStorage, sessionStorage].forEach((storage) => {
    ;[TOKEN_KEY, REFRESH_KEY, USER_KEY].forEach((key) => storage.removeItem(key))
  })
}

export function hasToken() {
  return Boolean(localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY))
}

export function readStoredUser(): AdminProfile | null {
  const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as AdminProfile
  } catch {
    return null
  }
}

export function errorMessage(error: unknown, fallback = 'Something went wrong') {
  if (!axios.isAxiosError(error)) return error instanceof Error ? error.message : fallback
  const body = error.response?.data
  if (typeof body?.detail === 'string') return body.detail
  if (Array.isArray(body?.detail)) {
    return body.detail.map((item: { msg?: string }) => item.msg).filter(Boolean).join(' · ')
  }
  return body?.message || body?.error || error.message || fallback
}

export const adminApi = {
  async login(email: string, password: string) {
    return (await api.post<LoginResponse>('/v1/admin/auth/login', { email, password })).data
  },
  async verifyLogin2FA(verification_id: string, code: string) {
    return (
      await api.post<LoginResponse>('/v1/admin/auth/login/verify-2fa', {
        verification_id,
        code,
      })
    ).data
  },
  async me() {
    return (await api.get<AdminProfile>('/v1/admin/auth/me')).data
  },
  async setup2FA() {
    return (
      await api.post<{ secret: string; provisioning_uri: string; issuer: string }>(
        '/v1/admin/auth/2fa/setup',
      )
    ).data
  },
  async confirm2FA(code: string) {
    return (
      await api.post<{ enabled: boolean; message: string }>(
        '/v1/admin/auth/2fa/confirm',
        { code },
      )
    ).data
  },
  async disable2FA(password: string, code: string) {
    return (
      await api.post<{ enabled: boolean; message: string }>(
        '/v1/admin/auth/2fa/disable',
        { password, code },
      )
    ).data
  },
  async admins() {
    return (await api.get<{ items: AdminUser[]; total: number }>('/v1/admin/users')).data
  },
  async createAdmin(payload: {
    email: string
    password: string
    first_name: string
    last_name: string
    admin_role: AdminRole
  }) {
    return (await api.post('/v1/admin/users', payload)).data
  },
  async updateAdmin(
    id: string,
    payload: Partial<Pick<AdminUser, 'admin_role' | 'is_active' | 'first_name' | 'last_name'>>,
  ) {
    return (await api.patch(`/v1/admin/users/${id}`, payload)).data
  },
  async deleteAdmin(id: string) {
    return (await api.delete(`/v1/admin/users/${id}`)).data
  },
  async doctors(params: {
    verification_status?: VerificationStatus | ''
    q?: string
    limit?: number
    offset?: number
  }) {
    return (
      await api.get<Paginated<Doctor>>('/v1/admin/doctors', { params })
    ).data
  },
  async doctor(id: string) {
    return (await api.get<DoctorDetail>(`/v1/admin/doctors/${id}`)).data
  },
  async verifyDoctor(id: string, action: 'approve' | 'reject', reason?: string) {
    return (
      await api.patch(`/v1/admin/doctors/${id}/verification`, { action, reason })
    ).data
  },
  async deactivateDoctor(id: string) {
    return (await api.patch(`/v1/admin/doctors/${id}/deactivate`)).data
  },
  async deleteDoctor(id: string) {
    return (await api.delete(`/v1/admin/doctors/${id}`)).data
  },
  async patients(params: {
    q?: string
    is_active?: boolean
    limit?: number
    offset?: number
  }) {
    return (
      await api.get<Paginated<Patient>>('/v1/admin/patients', { params })
    ).data
  },
  async patient(id: string) {
    return (await api.get<Patient>(`/v1/admin/patients/${id}`)).data
  },
  async updatePatient(id: string, payload: { is_active?: boolean; is_verified?: boolean }) {
    return (await api.patch<Patient>(`/v1/admin/patients/${id}`, payload)).data
  },
  async deletePatient(id: string) {
    return (await api.delete(`/v1/admin/patients/${id}`)).data
  },
  async patientDocuments(id: string, doc_type?: string) {
    return (
      await api.get<{ data: PatientDocument[]; total: number }>(
        `/v1/admin/patients/${id}/documents`,
        { params: { doc_type: doc_type || undefined } },
      )
    ).data
  },
  async updatePatientDocument(
    userId: string,
    documentId: string,
    payload: { title?: string | null; is_starred?: boolean },
  ) {
    return (
      await api.put<PatientDocument>(
        `/v1/admin/patients/${userId}/documents/${documentId}`,
        payload,
      )
    ).data
  },
  async deletePatientDocument(userId: string, documentId: string) {
    await api.delete(`/v1/admin/patients/${userId}/documents/${documentId}`)
  },
  async openProtectedFile(path: string) {
    const response = await api.get<Blob>(path, { responseType: 'blob' })
    const url = URL.createObjectURL(response.data)
    window.open(url, '_blank', 'noopener,noreferrer')
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
  },
}
