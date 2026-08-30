import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import axios from 'axios'
import Input from '../../components/Input'
import Button from '../../components/Button'
import { useAuth } from '../../context/AuthContext'
import { ShieldCheck, UserPlus, CheckCircle2, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'

const Signup = () => {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [branch, setBranch] = useState('')
  const [chennaiArea, setChennaiArea] = useState('')
  const [role, setRole] = useState('')
  const [loading, setLoading] = useState(false)

  const tamilNaduDistricts = [
    'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri',
    'Dindigul', 'Erode', 'Kallakurichi', 'Kanchipuram', 'Kanniyakumari', 'Karur',
    'Krishnagiri', 'Madurai', 'Mayiladuthurai', 'Nagapattinam', 'Namakkal', 'Nilgiris',
    'Perambalur', 'Pudukkottai', 'Ramanathapuram', 'Ranipet', 'Salem', 'Sivagangai',
    'Tenkasi', 'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli',
    'Tirupathur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur', 'Vellore',
    'Viluppuram', 'Virudhunagar'
  ]

  const chennaiAreas = [
    'Anna Nagar', 'Basin Bridge', 'Broadway', 'Ennore', 'Erukanchery', 'George Town',
    'ICF Colony', 'Jamalia', 'Kathirvedu', 'Kathivakkam', 'Kodungaiyur', 'Korukkupet',
    'Kosapet', 'Lakshmipuram', 'Madhavaram', 'Madhavaram Milk Colony', 'M.K.B. Nagar',
    'Manali', 'Manali New Town', 'Manjambakkam', 'Mannadi', 'Mathur',
    'North Madras', 'Minjur', 'Moolakadai', 'Naravarikuppam', 'New Washermenpet',
    'Old Washermenpet', 'Otteri', 'Park Town', "Parry's Corner", 'Pattalam', 'Perambur',
    'Periamet', 'Ponniammanmedu', 'Pulianthope', 'Puzhal', 'Red Hills', 'Royapuram',
    'Selavoyal', 'Sembiam', 'Surapet', 'T.V.K. Nagar', 'Tiruvottiyur', 'Tondiarpet',
    'Adambakkam', 'Adyar', 'Alandur', 'Besant Nagar', 'Chetpet', 'Chromepet',
    'Egmore', 'Gopalapuram', 'Guindy', 'Hastinapuram', 'Injambakkam', 'Mudichur', 'Mylapore',
    'Nanganallur', 'Neelankarai', 'Palavakkam', 'Pallavaram', 'Pallikaranai', 'Pammal',
    'Saidapet', 'Selaiyur', 'Sholinganallur', 'Tambaram', 'Taramani',
    'Teynampet', 'Thiruvanmiyur', 'Thoraipakkam', 'Velachery', 'West Mambalam',
    'Ambattur', 'Aminjikarai', 'Arumbakkam', 'Ashok Nagar', 'Avadi', 'Ayanavaram',
    'K.K. Nagar', 'Korattur', 'Koyambedu', 'Maduravoyal', 'Mogappair', 'Padi',
    'Poonamallee', 'Porur', 'Ramapuram', 'Saligramam', 'Vadapalani', 'Virugambakkam',
  ]

  const roleOptions = [
    'Branch Manager',
    'Assistant Branch Manager',
    'Customer Relationship Officer',
    'Cashier / Teller',
    'Loan Officer',
    'KYC & Compliance Officer',
    'Priority Banking Manager',
    'IT Support Officer',
  ]

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (password !== confirmPassword) {
      alert('Passwords do not match')
      return
    }
    setLoading(true)

    const branchToSend = branch === 'Chennai' && chennaiArea
      ? `Chennai - ${chennaiArea}`
      : branch

    try {
      const response = await axios.post('http://localhost:5000/api/auth/register', {
        fullName,
        email,
        password,
        role,
        branch: branchToSend,
      })

      if (response.data?.success) {
        const { user, session } = response.data
        const userPayload = {
          id: user?.id,
          email: user?.email,
          fullName: fullName,
          role: role,
          branch: branchToSend,
          accessToken: session?.access_token,
        }
        login(userPayload)
        navigate('/dashboard')
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 relative overflow-hidden font-display py-12">
      {/* Decorative Background */}
      <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-orange-500/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl z-10"
      >
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-orange-600 shadow-xl shadow-orange-200 mb-6">
            <ShieldCheck className="h-9 w-9 text-white" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-3 text-balance">Initialize Officer Profile</h1>
          <p className="text-slate-500 font-medium">Register the FaceVault secure monitoring system for your branch</p>
        </div>

        {/* Main Card */}
        <div className="premium-card p-1">
          <div className="bg-white rounded-[20px] p-8 md:p-12">
            <div className="flex items-center gap-4 mb-10">
              <div className="h-12 w-12 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100">
                <UserPlus className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Agent Onboarding</h2>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Complete system registration</p>
              </div>
            </div>

            <form className="space-y-8" onSubmit={handleSubmit}>
              {/* Personal Info Grid */}
              <div className="grid md:grid-cols-2 gap-6">
                <Input
                  label="Full Name"
                  placeholder="Officer name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
                <div className="space-y-2">
                  <label className="text-[13px] font-bold text-slate-700 uppercase tracking-wide ml-1">Assigned Role</label>
                  <select
                    className="w-full rounded-xl border border-slate-200 bg-white/50 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all duration-200"
                    required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="">Select Role</option>
                    {roleOptions.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </div>

              <Input
                label="Official Identity (Email)"
                type="email"
                placeholder="officer@facevault.ai"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              {/* Branch Selection */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[13px] font-bold text-slate-700 uppercase tracking-wide ml-1">Branch District</label>
                  <select
                    className="w-full rounded-xl border border-slate-200 bg-white/50 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all duration-200"
                    required
                    value={branch}
                    onChange={(e) => {
                      setBranch(e.target.value)
                      setChennaiArea('')
                    }}
                  >
                    <option value="">Select District</option>
                    {tamilNaduDistricts.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                {branch === 'Chennai' && (
                  <div className="space-y-2">
                    <label className="text-[13px] font-bold text-slate-700 uppercase tracking-wide ml-1">Chennai Area Log</label>
                    <select
                      className="w-full rounded-xl border border-slate-200 bg-white/50 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all duration-200"
                      required
                      value={chennaiArea}
                      onChange={(e) => setChennaiArea(e.target.value)}
                    >
                      <option value="">Select Area</option>
                      {chennaiAreas.map((a) => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                )}
              </div>

              {/* Password Group */}
              <div className="grid md:grid-cols-2 gap-6">
                <Input
                  label="Access Key"
                  type="password"
                  placeholder="Minimum 8 characters"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Input
                  label="Verify Access Key"
                  type="password"
                  placeholder="Confirm password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              {/* Requirements & Consent */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Security Checksum
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    '8+ Characters',
                    'Complex String',
                    'AES-256 Lock',
                    'Biometric Ready'
                  ].map((req, i) => (
                    <div key={i} className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
                      <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                      <span>{req}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-3 px-1">
                <input type="checkbox" className="mt-1 w-4.5 h-4.5 rounded-lg border-slate-200 text-orange-600 focus:ring-orange-500/20" required />
                <span className="text-xs font-medium text-slate-500 leading-relaxed">
                  I understand this is a restricted financial monitoring environment and agree to the
                  <button type="button" className="text-orange-600 font-bold hover:underline mx-1">Privacy Protocol</button>
                  and
                  <button type="button" className="text-orange-600 font-bold hover:underline ml-1">Operational Mandate</button>.
                </span>
              </div>

              <Button type="submit" disabled={loading} className="w-full py-4 text-base relative group overflow-hidden">
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? 'Processing Protocol...' : 'Create Secure Profile'}
                  <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-orange-700 to-orange-600 transition-transform -translate-x-full group-hover:translate-x-0"></div>
              </Button>
            </form>
          </div>
        </div>

        {/* Footer Link */}
        <div className="text-center mt-10">
          <p className="text-slate-500 font-medium tracking-tight">
            Already verified?{' '}
            <Link to="/login" className="text-orange-600 font-bold hover:underline">Access Secure Core</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}

export default Signup
