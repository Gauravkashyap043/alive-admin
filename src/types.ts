export type AdminRole = 'super_admin' | 'admin'
export type VerificationStatus = 'none' | 'pending' | 'verified' | 'rejected'

export type AdminProfile = {
  id: string
  email: string
  name?: string | null
  role?: string
  first_name?: string | null
  last_name?: string | null
  avatar_url?: string | null
  is_verified: boolean
  created_at: string
  mobile_number?: string | null
  admin_role?: AdminRole | null
  admin_2fa_enabled: boolean
}

export type LoginResponse = {
  requires_2fa: boolean
  verification_id?: string | null
  expires_in?: number | null
  access_token?: string | null
  refresh_token?: string | null
  token_type: string
  user?: AdminProfile | null
}

export type AdminUser = {
  id: string
  email: string
  first_name?: string | null
  last_name?: string | null
  name?: string | null
  admin_role: AdminRole
  is_active: boolean
  admin_2fa_enabled: boolean
  created_at: string
}

export type Doctor = {
  id: string
  full_name: string
  specialty?: string | null
  registration_number?: string | null
  verification_status: VerificationStatus
  is_active: boolean
  documents_count: number
  submitted_at?: string | null
  verified_at?: string | null
  user_email?: string | null
  created_at: string
}

export type DoctorDocument = {
  id: string
  doc_type: string
  file_name?: string | null
  content_type?: string | null
  uploaded_at: string
  download_url?: string | null
  view_path: string
}

export type DoctorDetail = Doctor & {
  user_id?: string | null
  qualifications?: string[] | null
  phone?: string | null
  bio?: string | null
  years_experience?: number | null
  fee_amount?: number | null
  fee_currency?: string | null
  session_minutes: number
  rejection_reason?: string | null
  updated_at: string
  documents: DoctorDocument[]
}

export type Patient = {
  id: string
  email: string
  name?: string | null
  first_name?: string | null
  last_name?: string | null
  mobile_number?: string | null
  country_code?: string | null
  country_name?: string | null
  is_active: boolean
  is_verified: boolean
  login_type?: string | null
  created_at: string
  updated_at?: string
  documents_count: number
  appointments_count: number
}

export type PatientDocument = {
  id: string
  user_id: string
  title?: string | null
  file_name?: string | null
  content_type?: string | null
  doc_type: string
  is_starred: boolean
  download_url?: string | null
  view_path: string
  created_at: string
}

export type Paginated<T> = {
  data: T[]
  total: number
  limit: number
  offset: number
}
