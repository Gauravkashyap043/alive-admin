import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
import {
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import clsx from 'clsx'
import {
  FiAlertCircle,
  FiCheck,
  FiChevronRight,
  FiClock,
  FiCalendar,
  FiEye,
  FiFileText,
  FiGrid,
  FiLock,
  FiLogOut,
  FiMenu,
  FiMessageSquare,
  FiMoreHorizontal,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiSettings,
  FiShield,
  FiStar,
  FiTrash2,
  FiUserCheck,
  FiUsers,
  FiX,
} from 'react-icons/fi'
import type { IconType } from 'react-icons'
import logo from './assets/logo.png'
import loginFrame from './assets/login-frame.png'
import loginDoctor from './assets/login-doctor.png'
import { adminApi, clearSession, errorMessage, hasToken, readStoredUser, saveSession } from './api'
import type {
  AdminProfile,
  AdminRole,
  AdminUser,
  DoctorDetail,
  Patient,
  PatientDocument,
  VerificationStatus,
} from './types'
import {
  AppointmentsPreviewPage,
  ClinicalRecordsPreviewPage,
  ConversationsPreviewPage,
  PlatformPreviewPage,
} from './pages/preview/PreviewPages'

type AuthValue = {
  user: AdminProfile | null
  loading: boolean
  setUser: (user: AdminProfile | null) => void
  logout: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('AuthProvider missing')
  return value
}

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminProfile | null>(() => readStoredUser())
  const [loading, setLoading] = useState(hasToken())

  useEffect(() => {
    if (!hasToken()) return
    adminApi
      .me()
      .then(setUser)
      .catch(() => {
        clearSession()
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      setUser,
      logout: () => {
        clearSession()
        setUser(null)
      },
    }),
    [loading, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <FullScreenMessage message="Loading admin workspace..." />
  if (!user) {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

function FullScreenMessage({ message }: { message: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f6fb] text-sm font-semibold text-slate-500">
      <FiRefreshCw className="mr-3 animate-spin text-[#8a37ff]" />
      {message}
    </div>
  )
}

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, setUser } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [verificationId, setVerificationId] = useState('')
  const [code, setCode] = useState('')
  const [expiresIn, setExpiresIn] = useState<number | null>(null)
  const [error, setError] = useState('')

  const destination =
    (location.state as { from?: string } | null)?.from || '/dashboard'

  useEffect(() => {
    if (user) navigate(destination, { replace: true })
  }, [destination, navigate, user])

  const loginMutation = useMutation({
    mutationFn: () => adminApi.login(email.trim().toLowerCase(), password),
    onSuccess: (response) => {
      if (response.requires_2fa && response.verification_id) {
        setVerificationId(response.verification_id)
        setExpiresIn(response.expires_in || null)
        setError('')
        return
      }
      const nextUser = saveSession(response, remember)
      setUser(nextUser)
      navigate(destination, { replace: true })
    },
    onError: (err) => setError(errorMessage(err, 'Unable to sign in')),
  })

  const verifyMutation = useMutation({
    mutationFn: () => adminApi.verifyLogin2FA(verificationId, code),
    onSuccess: (response) => {
      const nextUser = saveSession(response, remember)
      setUser(nextUser)
      navigate(destination, { replace: true })
    },
    onError: (err) => setError(errorMessage(err, 'Invalid authentication code')),
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (verificationId) verifyMutation.mutate()
    else loginMutation.mutate()
  }

  const pending = loginMutation.isPending || verifyMutation.isPending

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[minmax(460px,42%)_1fr]">
      <aside className="relative hidden overflow-hidden bg-[#8a37ff] lg:block">
        <img src={loginFrame} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <img
          src={loginDoctor}
          alt=""
          className="absolute bottom-0 left-[-8%] w-[116%] max-w-none object-contain opacity-90"
        />
        <div className="absolute left-10 right-10 top-12 text-white">
          <div className="inline-flex items-center gap-2 rounded-md bg-black/25 px-3 py-2 text-sm font-semibold backdrop-blur">
            <FiShield /> Secure administration
          </div>
          <h2 className="mt-5 max-w-md text-4xl font-bold leading-tight">
            Keep every care journey trusted and accountable.
          </h2>
        </div>
        <div className="absolute bottom-10 left-10 right-10 rounded-lg bg-black/45 p-5 text-white backdrop-blur-md">
          <div className="flex items-center gap-4">
            <FiUserCheck className="h-9 w-9 shrink-0" />
            <div>
              <p className="font-bold">Clinical verification workspace</p>
              <p className="mt-1 text-sm text-white/70">
                Review providers, protect patient accounts, and manage access.
              </p>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-[460px]">
          <img src={logo} alt="AliveAI Admin" className="mx-auto h-[76px] w-auto object-contain" />
          <div className="mt-6 text-center">
            <p className="text-sm font-bold uppercase tracking-[.14em] text-[#8a37ff]">
              Admin Console
            </p>
            <h1 className="mt-2 text-4xl font-bold text-slate-950">
              {verificationId ? 'Verify your identity' : 'Welcome back'}
            </h1>
            <p className="mt-3 text-slate-500">
              {verificationId
                ? 'Enter the 6-digit code from your authenticator app.'
                : 'Sign in with your authorized admin account.'}
            </p>
          </div>

          <form className="mt-9 space-y-5" onSubmit={handleSubmit}>
            {error ? <Alert message={error} /> : null}
            {verificationId ? (
              <>
                <div>
                  <label className="label" htmlFor="two-factor-code">Authentication code</label>
                  <input
                    id="two-factor-code"
                    className="field text-center text-xl font-bold tracking-[.35em]"
                    value={code}
                    onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="000000"
                    required
                    autoFocus
                  />
                  {expiresIn ? (
                    <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                      <FiClock /> Code request expires in about {Math.ceil(expiresIn / 60)} minutes.
                    </p>
                  ) : null}
                </div>
                <button className="btn-primary w-full" disabled={pending || code.length !== 6}>
                  {pending ? 'Verifying...' : 'Verify and continue'}
                </button>
                <button
                  type="button"
                  className="btn-secondary w-full"
                  onClick={() => {
                    setVerificationId('')
                    setCode('')
                    setError('')
                  }}
                >
                  Back to sign in
                </button>
              </>
            ) : (
              <>
                <div>
                  <label className="label" htmlFor="email">Email address</label>
                  <input
                    id="email"
                    className="field"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="admin@aliveai.com"
                    autoComplete="email"
                    required
                  />
                </div>
                <div>
                  <label className="label" htmlFor="password">Password</label>
                  <input
                    id="password"
                    className="field"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />
                </div>
                <label className="flex items-center gap-3 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(event) => setRemember(event.target.checked)}
                    className="h-4 w-4 accent-[#8a37ff]"
                  />
                  Keep me signed in on this device
                </label>
                <button className="btn-primary w-full" disabled={pending}>
                  <FiLock />
                  {pending ? 'Signing in...' : 'Sign in securely'}
                </button>
              </>
            )}
          </form>
        </div>
      </main>
    </div>
  )
}

function Alert({ message, success = false }: { message: string; success?: boolean }) {
  return (
    <div
      className={clsx(
        'flex items-start gap-3 rounded-lg border px-4 py-3 text-sm font-medium',
        success
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-red-200 bg-red-50 text-red-700',
      )}
    >
      {success ? <FiCheck className="mt-0.5 shrink-0" /> : <FiAlertCircle className="mt-0.5 shrink-0" />}
      {message}
    </div>
  )
}

const navItems: { to: string; label: string; icon: IconType }[] = [
  { to: '/dashboard', label: 'Overview', icon: FiGrid },
  { to: '/dashboard/doctors', label: 'Doctors', icon: FiUserCheck },
  { to: '/dashboard/patients', label: 'Patients', icon: FiUsers },
  { to: '/dashboard/appointments', label: 'Appointments', icon: FiCalendar },
  { to: '/dashboard/clinical-records', label: 'Clinical records', icon: FiFileText },
  { to: '/dashboard/conversations', label: 'AI conversations', icon: FiMessageSquare },
  { to: '/dashboard/admins', label: 'Admin users', icon: FiShield },
  { to: '/dashboard/security', label: 'Security', icon: FiLock },
  { to: '/dashboard/platform', label: 'Platform', icon: FiSettings },
]

function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const current = navItems.find((item) =>
    item.to === '/dashboard'
      ? location.pathname === '/dashboard'
      : location.pathname.startsWith(item.to),
  )

  const sidebar = (
    <aside className="flex h-full w-[250px] flex-col border-r border-[#e1e5ec] bg-white">
      <div className="flex h-[128px] items-center justify-center border-b border-[#f0f1f4]">
        <img src={logo} alt="AliveAI Admin" className="h-[68px] w-auto object-contain" />
      </div>
      <nav className="flex-1 space-y-2 overflow-y-auto px-5 py-6">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                clsx(
                  'flex min-h-[44px] items-center gap-3 rounded-md px-4 text-sm font-semibold transition',
                  isActive
                    ? 'bg-[#8a37ff] text-white shadow-[0_7px_18px_rgba(138,55,255,.2)]'
                    : 'text-slate-600 hover:bg-violet-50 hover:text-[#7229dc]',
                )
              }
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          )
        })}
      </nav>
      <div className="border-t border-[#eef1f5] p-5">
        <button
          className="flex min-h-[42px] w-full items-center gap-3 rounded-md px-4 text-sm font-semibold text-slate-600 hover:bg-red-50 hover:text-red-600"
          onClick={() => {
            logout()
            navigate('/sign-in', { replace: true })
          }}
        >
          <FiLogOut className="h-5 w-5" /> Log out
        </button>
      </div>
    </aside>
  )

  return (
    <div className="flex h-screen overflow-hidden bg-[#f4f6fb]">
      <div className="hidden md:block">{sidebar}</div>
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button className="absolute inset-0 bg-black/35" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />
          <div className="relative h-full w-[250px]">{sidebar}</div>
        </div>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[76px] shrink-0 items-center justify-between border-b border-[#e1e5ec] bg-white px-4 md:px-8">
          <div className="flex items-center gap-3">
            <button className="btn-secondary h-10 min-h-0 w-10 p-0 md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <FiMenu />
            </button>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{current?.label || 'Admin'}</h1>
              <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">AliveAI operations workspace</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-slate-800">{displayName(user)}</p>
              <p className="text-xs capitalize text-slate-500">{user?.admin_role?.replace('_', ' ') || 'Admin'}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ede4ff] text-sm font-extrabold text-[#7229dc]">
              {initials(displayName(user))}
            </div>
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function displayName(user?: AdminProfile | null) {
  return (
    user?.name ||
    [user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
    user?.email ||
    'Admin'
  )
}

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function formatDate(value?: string | null) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(date)
}

function StatusBadge({ status }: { status: string | boolean }) {
  const value = typeof status === 'boolean' ? (status ? 'active' : 'inactive') : status
  const styles: Record<string, string> = {
    active: 'bg-emerald-50 text-emerald-700',
    verified: 'bg-emerald-50 text-emerald-700',
    pending: 'bg-amber-50 text-amber-700',
    rejected: 'bg-red-50 text-red-700',
    inactive: 'bg-slate-100 text-slate-600',
    none: 'bg-slate-100 text-slate-600',
    super_admin: 'bg-violet-50 text-violet-700',
    admin: 'bg-blue-50 text-blue-700',
  }
  return (
    <span className={clsx('inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize', styles[value] || styles.none)}>
      {value.replace('_', ' ')}
    </span>
  )
}

function PageHeader({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h2 className="text-2xl font-bold text-slate-950">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center px-6 text-center text-slate-500">
      <FiFileText className="h-9 w-9 text-slate-300" />
      <p className="mt-3 text-sm font-semibold">{message}</p>
    </div>
  )
}

function LoadingPanel() {
  return (
    <div className="flex min-h-[240px] items-center justify-center text-sm font-semibold text-slate-500">
      <FiRefreshCw className="mr-3 animate-spin text-[#8a37ff]" /> Loading...
    </div>
  )
}

function OverviewPage() {
  const doctors = useQuery({ queryKey: ['doctors', 'overview'], queryFn: () => adminApi.doctors({ limit: 200 }) })
  const patients = useQuery({ queryKey: ['patients', 'overview'], queryFn: () => adminApi.patients({ limit: 200 }) })
  const admins = useQuery({ queryKey: ['admins'], queryFn: adminApi.admins })
  const navigate = useNavigate()

  const pending = doctors.data?.data.filter((doctor) => doctor.verification_status === 'pending') || []
  const metrics = [
    { label: 'Registered doctors', value: doctors.data?.total ?? '—', icon: FiUserCheck, color: 'bg-violet-50 text-violet-700' },
    { label: 'Pending reviews', value: pending.length || 0, icon: FiClock, color: 'bg-amber-50 text-amber-700' },
    { label: 'Patient accounts', value: patients.data?.total ?? '—', icon: FiUsers, color: 'bg-blue-50 text-blue-700' },
    { label: 'Admin users', value: admins.data?.total ?? '—', icon: FiShield, color: 'bg-emerald-50 text-emerald-700' },
  ]

  return (
    <>
      <PageHeader title="Operations overview" description="A live view of access, verification, and account activity." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon
          return (
            <div key={metric.label} className="panel p-5">
              <div className={clsx('flex h-10 w-10 items-center justify-center rounded-md', metric.color)}><Icon /></div>
              <p className="mt-5 text-3xl font-bold text-slate-950">{metric.value}</p>
              <p className="mt-1 text-sm font-semibold text-slate-500">{metric.label}</p>
            </div>
          )
        })}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        <section className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="font-bold text-slate-900">Verification queue</h3>
              <p className="mt-0.5 text-xs text-slate-500">Doctors awaiting review</p>
            </div>
            <button className="btn-secondary" onClick={() => navigate('/dashboard/doctors')}>View all <FiChevronRight /></button>
          </div>
          {doctors.isLoading ? <LoadingPanel /> : pending.length === 0 ? <EmptyState message="No doctors are waiting for verification." /> : (
            <div className="divide-y divide-slate-100">
              {pending.slice(0, 6).map((doctor) => (
                <button key={doctor.id} className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-violet-50/40" onClick={() => navigate(`/dashboard/doctors?selected=${doctor.id}`)}>
                  <div>
                    <p className="font-bold text-slate-800">{doctor.full_name}</p>
                    <p className="mt-1 text-xs text-slate-500">{doctor.specialty || 'Specialty not provided'} · {doctor.documents_count} documents</p>
                  </div>
                  <StatusBadge status="pending" />
                </button>
              ))}
            </div>
          )}
        </section>
        <section className="panel p-5">
          <h3 className="font-bold text-slate-900">Platform health</h3>
          <div className="mt-5 space-y-5">
            <HealthRow label="Admin API" state={doctors.isError ? 'Needs attention' : 'Operational'} ok={!doctors.isError} />
            <HealthRow label="Doctor directory" state={doctors.isFetching ? 'Syncing' : 'Available'} ok={!doctors.isError} />
            <HealthRow label="Patient directory" state={patients.isFetching ? 'Syncing' : 'Available'} ok={!patients.isError} />
          </div>
          <div className="mt-6 border-t border-slate-100 pt-5">
            <p className="text-xs font-bold uppercase tracking-[.08em] text-slate-400">Admin security</p>
            <p className="mt-3 text-sm leading-6 text-slate-600">Use two-factor authentication for every privileged account and review access regularly.</p>
            <button className="btn-secondary mt-4 w-full" onClick={() => navigate('/dashboard/security')}><FiShield /> Review security</button>
          </div>
        </section>
      </div>
    </>
  )
}

function HealthRow({ label, state, ok }: { label: string; state: string; ok: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className={clsx('h-2.5 w-2.5 rounded-full', ok ? 'bg-emerald-500' : 'bg-red-500')} />
        <span className="text-sm font-semibold text-slate-700">{label}</span>
      </div>
      <span className="text-xs font-semibold text-slate-500">{state}</span>
    </div>
  )
}

function DoctorsPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<VerificationStatus | ''>('')
  const params = new URLSearchParams(useLocation().search)
  const [selectedId, setSelectedId] = useState(params.get('selected') || '')
  const [action, setAction] = useState<'approve' | 'reject' | 'deactivate' | 'delete' | null>(null)
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')

  const list = useQuery({
    queryKey: ['doctors', search, status],
    queryFn: () => adminApi.doctors({ q: search || undefined, verification_status: status, limit: 100 }),
  })
  const detail = useQuery({
    queryKey: ['doctor', selectedId],
    queryFn: () => adminApi.doctor(selectedId),
    enabled: Boolean(selectedId),
  })

  const actionMutation = useMutation({
    mutationFn: async () => {
      if (!action) return
      if (action === 'approve' || action === 'reject') {
        await adminApi.verifyDoctor(selectedId, action, reason || undefined)
      } else if (action === 'deactivate') await adminApi.deactivateDoctor(selectedId)
      else await adminApi.deleteDoctor(selectedId)
    },
    onSuccess: () => {
      setMessage(`Doctor ${action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : action === 'delete' ? 'deleted' : 'deactivated'} successfully.`)
      setAction(null)
      setReason('')
      if (action === 'delete') setSelectedId('')
      void queryClient.invalidateQueries({ queryKey: ['doctors'] })
      void queryClient.invalidateQueries({ queryKey: ['doctor', selectedId] })
    },
    onError: (err) => setMessage(errorMessage(err)),
  })

  return (
    <>
      <PageHeader title="Doctor verification" description="Review credentials, documents, and account standing." />
      {message ? <div className="mb-4"><Alert message={message} success={!message.toLowerCase().includes('error')} /></div> : null}
      <div className="panel mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-3.5 text-slate-400" />
          <input className="field pl-10" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search doctor, specialty, or registration" />
        </div>
        <select className="field sm:w-[210px]" value={status} onChange={(event) => setStatus(event.target.value as VerificationStatus | '')}>
          <option value="">All verification states</option>
          <option value="pending">Pending</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
          <option value="none">Not submitted</option>
        </select>
      </div>
      <div className="panel table-scroll">
        {list.isLoading ? <LoadingPanel /> : !list.data?.data.length ? <EmptyState message="No doctors match these filters." /> : (
          <table className="data-table">
            <thead><tr><th>Doctor</th><th>Specialty</th><th>Registration</th><th>Documents</th><th>Status</th><th>Joined</th><th /></tr></thead>
            <tbody>
              {list.data.data.map((doctor) => (
                <tr key={doctor.id}>
                  <td><p className="font-bold text-slate-800">{doctor.full_name}</p><p className="mt-1 text-xs text-slate-500">{doctor.user_email || 'No email'}</p></td>
                  <td>{doctor.specialty || '—'}</td><td>{doctor.registration_number || '—'}</td>
                  <td>{doctor.documents_count}</td><td><StatusBadge status={doctor.verification_status} /></td>
                  <td>{formatDate(doctor.created_at)}</td>
                  <td><button className="btn-secondary min-h-9 px-3" onClick={() => setSelectedId(doctor.id)}><FiEye /> Review</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Drawer open={Boolean(selectedId)} onClose={() => setSelectedId('')} title="Doctor review">
        {detail.isLoading ? <LoadingPanel /> : detail.data ? (
          <DoctorDetailView
            doctor={detail.data}
            onAction={setAction}
            onOpenFile={(path) => adminApi.openProtectedFile(path).catch((err) => setMessage(errorMessage(err, 'Unable to open document')))}
          />
        ) : <EmptyState message="Unable to load this doctor." />}
      </Drawer>
      <ConfirmDialog
        open={Boolean(action)}
        title={action === 'approve' ? 'Approve doctor' : action === 'reject' ? 'Reject doctor' : action === 'delete' ? 'Delete doctor account' : 'Deactivate doctor account'}
        confirmLabel={action === 'approve' ? 'Approve doctor' : action === 'reject' ? 'Reject doctor' : action === 'delete' ? 'Delete account' : 'Deactivate'}
        destructive={action !== 'approve'}
        pending={actionMutation.isPending}
        onClose={() => setAction(null)}
        onConfirm={() => actionMutation.mutate()}
      >
        <p className="text-sm leading-6 text-slate-600">
          {action === 'approve'
            ? 'This grants the doctor verified status and activates their account.'
            : action === 'reject'
              ? 'The doctor will see the reason and can update their submission.'
              : 'This is a privileged account action. Confirm that you intend to continue.'}
        </p>
        {action === 'reject' ? (
          <div className="mt-4"><label className="label" htmlFor="rejection-reason">Rejection reason</label><textarea id="rejection-reason" className="field h-28 py-3" value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} required /></div>
        ) : null}
      </ConfirmDialog>
    </>
  )
}

function DoctorDetailView({ doctor, onAction, onOpenFile }: { doctor: DoctorDetail; onAction: (action: 'approve' | 'reject' | 'deactivate' | 'delete') => void; onOpenFile: (path: string) => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div><h3 className="text-xl font-bold text-slate-950">{doctor.full_name}</h3><p className="mt-1 text-sm text-slate-500">{doctor.user_email || 'No email'}</p></div>
        <StatusBadge status={doctor.verification_status} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Detail label="Specialty" value={doctor.specialty} /><Detail label="Registration" value={doctor.registration_number} />
        <Detail label="Experience" value={doctor.years_experience != null ? `${doctor.years_experience} years` : null} /><Detail label="Session" value={`${doctor.session_minutes} minutes`} />
        <Detail label="Phone" value={doctor.phone} /><Detail label="Fee" value={doctor.fee_amount != null ? `${doctor.fee_currency || ''} ${doctor.fee_amount}` : null} />
      </div>
      {doctor.qualifications?.length ? <div><p className="label">Qualifications</p><p className="text-sm leading-6 text-slate-700">{doctor.qualifications.join(', ')}</p></div> : null}
      {doctor.bio ? <div><p className="label">Professional bio</p><p className="text-sm leading-6 text-slate-700">{doctor.bio}</p></div> : null}
      {doctor.rejection_reason ? <Alert message={`Previous rejection: ${doctor.rejection_reason}`} /> : null}
      <div>
        <div className="mb-3 flex items-center justify-between"><p className="font-bold text-slate-900">Verification documents</p><span className="text-xs text-slate-500">{doctor.documents.length} files</span></div>
        <div className="space-y-2">
          {doctor.documents.length ? doctor.documents.map((document) => (
            <button key={document.id} className="flex w-full items-center justify-between rounded-md border border-slate-200 p-3 text-left hover:border-violet-300 hover:bg-violet-50/40" onClick={() => onOpenFile(document.view_path)}>
              <div className="flex min-w-0 items-center gap-3"><FiFileText className="shrink-0 text-[#8a37ff]" /><div className="min-w-0"><p className="truncate text-sm font-bold text-slate-800">{document.file_name || document.doc_type}</p><p className="mt-0.5 text-xs capitalize text-slate-500">{document.doc_type.replace('_', ' ')} · {formatDate(document.uploaded_at)}</p></div></div><FiEye className="shrink-0 text-slate-400" />
            </button>
          )) : <EmptyState message="No verification documents uploaded." />}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
        <button className="btn-primary" onClick={() => onAction('approve')}><FiCheck /> Approve</button>
        <button className="btn-secondary border-red-200 text-red-600" onClick={() => onAction('reject')}><FiX /> Reject</button>
        <button className="btn-secondary" onClick={() => onAction('deactivate')}>Deactivate</button>
        <button className="btn-secondary border-red-200 text-red-600" onClick={() => onAction('delete')}><FiTrash2 /> Delete</button>
      </div>
    </div>
  )
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  return <div className="rounded-md bg-slate-50 p-3"><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-1 text-sm font-bold text-slate-800">{value || '—'}</p></div>
}

function PatientsPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [message, setMessage] = useState('')
  const list = useQuery({ queryKey: ['patients', search], queryFn: () => adminApi.patients({ q: search || undefined, limit: 100 }) })
  const detail = useQuery({ queryKey: ['patient', selectedId], queryFn: () => adminApi.patient(selectedId), enabled: Boolean(selectedId) })
  const documents = useQuery({ queryKey: ['patient-documents', selectedId], queryFn: () => adminApi.patientDocuments(selectedId), enabled: Boolean(selectedId) })
  const update = useMutation({
    mutationFn: (payload: { is_active?: boolean; is_verified?: boolean }) => adminApi.updatePatient(selectedId, payload),
    onSuccess: () => {
      setMessage('Patient account updated.')
      void queryClient.invalidateQueries({ queryKey: ['patients'] })
      void queryClient.invalidateQueries({ queryKey: ['patient', selectedId] })
    },
    onError: (err) => setMessage(errorMessage(err)),
  })
  const remove = useMutation({
    mutationFn: () => adminApi.deletePatient(selectedId),
    onSuccess: () => {
      setSelectedId('')
      setMessage('Patient account deleted.')
      void queryClient.invalidateQueries({ queryKey: ['patients'] })
    },
    onError: (err) => setMessage(errorMessage(err)),
  })
  const documentAction = useMutation<void, Error, { document: PatientDocument; remove?: boolean }>({
    mutationFn: async ({ document, remove }) => {
      if (remove) {
        await adminApi.deletePatientDocument(selectedId, document.id)
      } else {
        await adminApi.updatePatientDocument(selectedId, document.id, {
          is_starred: !document.is_starred,
        })
      }
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['patient-documents', selectedId] }),
    onError: (err) => setMessage(errorMessage(err)),
  })

  return (
    <>
      <PageHeader title="Patient accounts" description="Search accounts, review records, and control account status." />
      {message ? <div className="mb-4"><Alert message={message} success={!message.toLowerCase().includes('error')} /></div> : null}
      <div className="panel mb-4 p-4"><div className="relative"><FiSearch className="absolute left-3 top-3.5 text-slate-400" /><input className="field pl-10" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by patient name, email, or mobile" /></div></div>
      <div className="panel table-scroll">
        {list.isLoading ? <LoadingPanel /> : !list.data?.data.length ? <EmptyState message="No patient accounts match this search." /> : (
          <table className="data-table">
            <thead><tr><th>Patient</th><th>Mobile</th><th>Appointments</th><th>Documents</th><th>Status</th><th>Joined</th><th /></tr></thead>
            <tbody>{list.data.data.map((patient) => (
              <tr key={patient.id}>
                <td><p className="font-bold text-slate-800">{patient.name || [patient.first_name, patient.last_name].filter(Boolean).join(' ') || 'Unnamed patient'}</p><p className="mt-1 text-xs text-slate-500">{patient.email}</p></td>
                <td>{patient.mobile_number || '—'}</td><td>{patient.appointments_count}</td><td>{patient.documents_count}</td><td><StatusBadge status={patient.is_active} /></td><td>{formatDate(patient.created_at)}</td>
                <td><button className="btn-secondary min-h-9 px-3" onClick={() => setSelectedId(patient.id)}><FiEye /> View</button></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
      <Drawer open={Boolean(selectedId)} onClose={() => setSelectedId('')} title="Patient account">
        {detail.isLoading ? <LoadingPanel /> : detail.data ? (
          <PatientDetailView
            patient={detail.data}
            documents={documents.data?.data || []}
            documentsLoading={documents.isLoading}
            pending={update.isPending || remove.isPending || documentAction.isPending}
            onToggleActive={() => update.mutate({ is_active: !detail.data?.is_active })}
            onToggleVerified={() => update.mutate({ is_verified: !detail.data?.is_verified })}
            onDelete={() => window.confirm('Delete this patient account permanently?') && remove.mutate()}
            onOpenFile={(path) => adminApi.openProtectedFile(path).catch((err) => setMessage(errorMessage(err)))}
            onStar={(document) => documentAction.mutate({ document })}
            onDeleteDocument={(document) => window.confirm('Delete this document?') && documentAction.mutate({ document, remove: true })}
          />
        ) : <EmptyState message="Unable to load this patient." />}
      </Drawer>
    </>
  )
}

function PatientDetailView({
  patient, documents, documentsLoading, pending, onToggleActive, onToggleVerified, onDelete, onOpenFile, onStar, onDeleteDocument,
}: {
  patient: Patient
  documents: PatientDocument[]
  documentsLoading: boolean
  pending: boolean
  onToggleActive: () => void
  onToggleVerified: () => void
  onDelete: () => void
  onOpenFile: (path: string) => void
  onStar: (document: PatientDocument) => void
  onDeleteDocument: (document: PatientDocument) => void
}) {
  const name = patient.name || [patient.first_name, patient.last_name].filter(Boolean).join(' ') || 'Unnamed patient'
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4"><div><h3 className="text-xl font-bold text-slate-950">{name}</h3><p className="mt-1 text-sm text-slate-500">{patient.email}</p></div><StatusBadge status={patient.is_active} /></div>
      <div className="grid grid-cols-2 gap-4"><Detail label="Mobile" value={patient.mobile_number} /><Detail label="Country" value={patient.country_name} /><Detail label="Login type" value={patient.login_type} /><Detail label="Joined" value={formatDate(patient.created_at)} /><Detail label="Appointments" value={String(patient.appointments_count)} /><Detail label="Documents" value={String(patient.documents_count)} /></div>
      <div>
        <div className="mb-3 flex items-center justify-between"><p className="font-bold text-slate-900">Patient documents</p><span className="text-xs text-slate-500">{documents.length} files</span></div>
        {documentsLoading ? <LoadingPanel /> : documents.length ? <div className="space-y-2">{documents.map((document) => (
          <div key={document.id} className="flex items-center gap-2 rounded-md border border-slate-200 p-3">
            <button className="min-w-0 flex-1 text-left" onClick={() => onOpenFile(document.view_path)}><p className="truncate text-sm font-bold text-slate-800">{document.title || document.file_name || document.doc_type}</p><p className="mt-0.5 text-xs capitalize text-slate-500">{document.doc_type} · {formatDate(document.created_at)}</p></button>
            <button className={clsx('p-2', document.is_starred ? 'text-amber-500' : 'text-slate-400')} onClick={() => onStar(document)} aria-label="Toggle starred"><FiStar /></button>
            <button className="p-2 text-red-500" onClick={() => onDeleteDocument(document)} aria-label="Delete document"><FiTrash2 /></button>
          </div>
        ))}</div> : <EmptyState message="This patient has no documents." />}
      </div>
      <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
        <button className="btn-secondary" disabled={pending} onClick={onToggleActive}>{patient.is_active ? 'Deactivate' : 'Activate'}</button>
        <button className="btn-secondary" disabled={pending} onClick={onToggleVerified}>{patient.is_verified ? 'Unverify' : 'Mark verified'}</button>
        <button className="btn-secondary col-span-2 border-red-200 text-red-600" disabled={pending} onClick={onDelete}><FiTrash2 /> Delete patient account</button>
      </div>
    </div>
  )
}

function AdminsPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [createOpen, setCreateOpen] = useState(false)
  const [editing, setEditing] = useState<AdminUser | null>(null)
  const [message, setMessage] = useState('')
  const list = useQuery({ queryKey: ['admins'], queryFn: adminApi.admins })
  const remove = useMutation({
    mutationFn: adminApi.deleteAdmin,
    onSuccess: () => {
      setMessage('Admin access revoked.')
      void queryClient.invalidateQueries({ queryKey: ['admins'] })
    },
    onError: (err) => setMessage(errorMessage(err)),
  })

  return (
    <>
      <PageHeader
        title="Admin users"
        description="Create and maintain privileged access to this workspace."
        action={user?.admin_role === 'super_admin' ? <button className="btn-primary" onClick={() => setCreateOpen(true)}><FiPlus /> Add admin</button> : undefined}
      />
      {message ? <div className="mb-4"><Alert message={message} success={!message.toLowerCase().includes('error')} /></div> : null}
      {user?.admin_role !== 'super_admin' ? <div className="mb-4"><Alert message="Only super admins can create, update, or revoke admin access." /></div> : null}
      <div className="panel table-scroll">
        {list.isLoading ? <LoadingPanel /> : !list.data?.items.length ? <EmptyState message="No admin users found." /> : (
          <table className="data-table">
            <thead><tr><th>Admin</th><th>Role</th><th>2FA</th><th>Status</th><th>Created</th><th /></tr></thead>
            <tbody>{list.data.items.map((admin) => (
              <tr key={admin.id}>
                <td><p className="font-bold text-slate-800">{admin.name || [admin.first_name, admin.last_name].filter(Boolean).join(' ') || 'Admin'}</p><p className="mt-1 text-xs text-slate-500">{admin.email}{admin.id === user?.id ? ' · You' : ''}</p></td>
                <td><StatusBadge status={admin.admin_role} /></td><td>{admin.admin_2fa_enabled ? <span className="font-semibold text-emerald-700">Enabled</span> : <span className="text-slate-500">Not enabled</span>}</td><td><StatusBadge status={admin.is_active} /></td><td>{formatDate(admin.created_at)}</td>
                <td>
                  {user?.admin_role === 'super_admin' && admin.id !== user.id ? (
                    <div className="flex gap-2"><button className="btn-secondary min-h-9 px-3" onClick={() => setEditing(admin)}><FiMoreHorizontal /> Edit</button><button className="btn-secondary min-h-9 border-red-200 px-3 text-red-600" onClick={() => window.confirm(`Revoke admin access for ${admin.email}?`) && remove.mutate(admin.id)}><FiTrash2 /></button></div>
                  ) : '—'}
                </td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
      <AdminFormModal
        key={editing?.id || (createOpen ? 'create' : 'closed')}
        open={createOpen || Boolean(editing)}
        admin={editing}
        onClose={() => { setCreateOpen(false); setEditing(null) }}
        onSuccess={(text) => {
          setMessage(text)
          setCreateOpen(false)
          setEditing(null)
          void queryClient.invalidateQueries({ queryKey: ['admins'] })
        }}
      />
    </>
  )
}

function AdminFormModal({ open, admin, onClose, onSuccess }: { open: boolean; admin: AdminUser | null; onClose: () => void; onSuccess: (message: string) => void }) {
  const [email, setEmail] = useState(admin?.email || '')
  const [password, setPassword] = useState('')
  const [firstName, setFirstName] = useState(admin?.first_name || '')
  const [lastName, setLastName] = useState(admin?.last_name || '')
  const [role, setRole] = useState<AdminRole>(admin?.admin_role || 'admin')
  const [active, setActive] = useState(admin?.is_active ?? true)
  const [error, setError] = useState('')

  const mutation = useMutation({
    mutationFn: () =>
      admin
        ? adminApi.updateAdmin(admin.id, { first_name: firstName, last_name: lastName, admin_role: role, is_active: active })
        : adminApi.createAdmin({ email, password, first_name: firstName, last_name: lastName, admin_role: role }),
    onSuccess: () => onSuccess(admin ? 'Admin user updated.' : 'Admin user created.'),
    onError: (err) => setError(errorMessage(err)),
  })

  return (
    <Modal open={open} onClose={onClose} title={admin ? 'Edit admin user' : 'Create admin user'}>
      <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); mutation.mutate() }}>
        {error ? <Alert message={error} /> : null}
        {!admin ? <div><label className="label" htmlFor="admin-email">Email</label><input id="admin-email" className="field" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></div> : null}
        <div className="grid gap-4 sm:grid-cols-2"><div><label className="label" htmlFor="admin-first-name">First name</label><input id="admin-first-name" className="field" value={firstName} onChange={(event) => setFirstName(event.target.value)} required /></div><div><label className="label" htmlFor="admin-last-name">Last name</label><input id="admin-last-name" className="field" value={lastName} onChange={(event) => setLastName(event.target.value)} required /></div></div>
        {!admin ? <div><label className="label" htmlFor="admin-password">Temporary password</label><input id="admin-password" className="field" type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required /><p className="mt-1.5 text-xs text-slate-500">Use at least 8 characters.</p></div> : null}
        <div><label className="label" htmlFor="admin-role">Access tier</label><select id="admin-role" className="field" value={role} onChange={(event) => setRole(event.target.value as AdminRole)}><option value="admin">Admin</option><option value="super_admin">Super admin</option></select></div>
        {admin ? <label className="flex items-center gap-3 text-sm font-semibold text-slate-700"><input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} className="h-4 w-4 accent-[#8a37ff]" /> Account active</label> : null}
        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5"><button type="button" className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={mutation.isPending}>{mutation.isPending ? 'Saving...' : admin ? 'Save changes' : 'Create admin'}</button></div>
      </form>
    </Modal>
  )
}

function SecurityPage() {
  const { user, setUser } = useAuth()
  const [setup, setSetup] = useState<{ secret: string; provisioning_uri: string } | null>(null)
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const setupMutation = useMutation({
    mutationFn: adminApi.setup2FA,
    onSuccess: (data) => { setSetup(data); setMessage('Authenticator secret generated. Confirm the first code to enable 2FA.') },
    onError: (err) => setMessage(errorMessage(err)),
  })
  const confirmMutation = useMutation({
    mutationFn: () => adminApi.confirm2FA(code),
    onSuccess: () => {
      if (user) setUser({ ...user, admin_2fa_enabled: true })
      setSetup(null); setCode(''); setMessage('Two-factor authentication is enabled.')
    },
    onError: (err) => setMessage(errorMessage(err)),
  })
  const disableMutation = useMutation({
    mutationFn: () => adminApi.disable2FA(password, code),
    onSuccess: () => {
      if (user) setUser({ ...user, admin_2fa_enabled: false })
      setPassword(''); setCode(''); setMessage('Two-factor authentication is disabled.')
    },
    onError: (err) => setMessage(errorMessage(err)),
  })
  const enabled = Boolean(user?.admin_2fa_enabled)

  return (
    <>
      <PageHeader title="Security" description="Manage stronger authentication for your admin account." />
      {message ? <div className="mb-4"><Alert message={message} success={!message.toLowerCase().includes('invalid') && !message.toLowerCase().includes('error')} /></div> : null}
      <div className="grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
        <section className="panel p-6">
          <div className="flex items-start justify-between gap-4"><div className="flex gap-4"><div className={clsx('flex h-11 w-11 shrink-0 items-center justify-center rounded-md', enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700')}><FiShield /></div><div><h3 className="font-bold text-slate-900">Two-factor authentication</h3><p className="mt-1 text-sm leading-6 text-slate-500">Require a time-based one-time code after your password.</p></div></div><StatusBadge status={enabled ? 'active' : 'inactive'} /></div>
          {!enabled && !setup ? <button className="btn-primary mt-6" onClick={() => setupMutation.mutate()} disabled={setupMutation.isPending}>{setupMutation.isPending ? 'Preparing...' : 'Set up authenticator'}</button> : null}
          {setup ? (
            <div className="mt-6 space-y-4 border-t border-slate-100 pt-6">
              <div><p className="label">Manual setup key</p><div className="rounded-md bg-slate-950 px-4 py-3 font-mono text-sm text-white break-all">{setup.secret}</div></div>
              <div><p className="label">Provisioning URI</p><p className="rounded-md bg-slate-50 p-3 text-xs leading-5 text-slate-600 break-all">{setup.provisioning_uri}</p></div>
              <div><label className="label" htmlFor="setup-code">6-digit code</label><input id="setup-code" className="field max-w-[220px] text-center font-bold tracking-[.25em]" inputMode="numeric" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" /></div>
              <button className="btn-primary" disabled={code.length !== 6 || confirmMutation.isPending} onClick={() => confirmMutation.mutate()}>{confirmMutation.isPending ? 'Confirming...' : 'Confirm and enable'}</button>
            </div>
          ) : null}
          {enabled ? (
            <div className="mt-6 space-y-4 border-t border-slate-100 pt-6">
              <p className="text-sm leading-6 text-slate-600">To disable 2FA, confirm your current password and an authenticator code.</p>
              <div><label className="label" htmlFor="disable-password">Current password</label><input id="disable-password" className="field" type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></div>
              <div><label className="label" htmlFor="disable-code">Authentication code</label><input id="disable-code" className="field max-w-[220px] text-center font-bold tracking-[.25em]" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="000000" /></div>
              <button className="btn-secondary border-red-200 text-red-600" disabled={!password || code.length !== 6 || disableMutation.isPending} onClick={() => disableMutation.mutate()}>{disableMutation.isPending ? 'Disabling...' : 'Disable 2FA'}</button>
            </div>
          ) : null}
        </section>
        <section className="panel p-6">
          <h3 className="font-bold text-slate-900">Account access</h3>
          <div className="mt-5 space-y-4">
            <Detail label="Signed in as" value={user?.email} />
            <Detail label="Access tier" value={user?.admin_role?.replace('_', ' ')} />
            <Detail label="Account created" value={formatDate(user?.created_at)} />
          </div>
          <div className="mt-6 rounded-md border border-violet-100 bg-violet-50 p-4">
            <p className="text-sm font-bold text-violet-900">Security recommendation</p>
            <p className="mt-2 text-sm leading-6 text-violet-800/75">Use a unique password and enable 2FA before performing account or verification actions.</p>
          </div>
        </section>
      </div>
    </>
  )
}

function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50">
      <button className="absolute inset-0 bg-black/35" aria-label="Close panel" onClick={onClose} />
      <aside className="absolute right-0 top-0 h-full w-full max-w-[610px] overflow-y-auto bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex h-[70px] items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-7"><h2 className="text-lg font-bold text-slate-900">{title}</h2><button className="btn-secondary h-9 min-h-0 w-9 p-0" onClick={onClose} aria-label="Close"><FiX /></button></div>
        <div className="p-5 sm:p-7">{children}</div>
      </aside>
    </div>
  )
}

function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <button className="absolute inset-0 bg-black/40" aria-label="Close dialog" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-lg bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5"><h2 className="text-lg font-bold text-slate-900">{title}</h2><button className="p-2 text-slate-500 hover:text-slate-900" onClick={onClose} aria-label="Close"><FiX /></button></div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

function ConfirmDialog({
  open, title, confirmLabel, destructive, pending, onClose, onConfirm, children,
}: {
  open: boolean
  title: string
  confirmLabel: string
  destructive?: boolean
  pending?: boolean
  onClose: () => void
  onConfirm: () => void
  children: ReactNode
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      {children}
      <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5">
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className={destructive ? 'btn-primary bg-red-600 hover:bg-red-700' : 'btn-primary'} disabled={pending} onClick={onConfirm}>{pending ? 'Working...' : confirmLabel}</button>
      </div>
    </Modal>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/sign-in" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="doctors" element={<DoctorsPage />} />
            <Route path="patients" element={<PatientsPage />} />
            <Route path="appointments" element={<AppointmentsPreviewPage />} />
            <Route path="clinical-records" element={<ClinicalRecordsPreviewPage />} />
            <Route path="conversations" element={<ConversationsPreviewPage />} />
            <Route path="admins" element={<AdminsPage />} />
            <Route path="security" element={<SecurityPage />} />
            <Route path="platform" element={<PlatformPreviewPage />} />
          </Route>
        </Route>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
