import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import axios from 'axios'
import Input from '../../components/Input'
import Button from '../../components/Button'
import { useAuth } from '../../context/AuthContext'
import { ShieldCheck, Lock, ArrowRight, UserCheck } from 'lucide-react'
import { motion } from 'framer-motion'

const Login = () => {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)

    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password,
      })

      if (response.data?.success) {
        const { employee, user, session } = response.data
        const userPayload = {
          id: user?.id,
          email: user?.email,
          fullName: employee?.full_name || employee?.name || user?.email?.split('@')[0],
          role: employee?.role,
          branch: employee?.branch,
          accessToken: session?.access_token,
        }
        login(userPayload)
        navigate('/dashboard')
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 relative overflow-hidden font-display">
      {/* Decorative Orbs */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-orange-500/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[480px] z-10"
      >
        {/* Brand Identity */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-orange-600 shadow-xl shadow-orange-200 mb-6">
            <ShieldCheck className="h-9 w-9 text-white" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-3">FaceVault</h1>
          <p className="text-slate-500 font-medium">Neural recognition & customer intelligence core</p>
        </div>

        {/* Main Card */}
        <div className="premium-card p-1">
          <div className="bg-white rounded-[20px] p-8 md:p-10">
            <div className="flex items-center gap-4 mb-10">
              <div className="h-12 w-12 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100">
                <Lock className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Secure Access</h2>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sign in to continue</p>
              </div>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-4">
                <Input
                  label="Network Identity"
                  type="email"
                  placeholder="name@facevault.ai"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Input
                  label="Access Key"
                  type="password"
                  placeholder="••••••••"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between px-1">
                <label className="flex items-center gap-2.5 group cursor-pointer">
                  <input type="checkbox" className="w-4.5 h-4.5 rounded-lg border-slate-200 text-orange-600 focus:ring-orange-500/20" />
                  <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900 transition-colors">Remember identity</span>
                </label>
                <button type="button" className="text-sm font-bold text-orange-600 hover:text-orange-700">Lost Key?</button>
              </div>

              <Button type="submit" disabled={loading} className="w-full py-4 text-base relative group overflow-hidden">
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? 'Authenticating...' : 'Establish Connection'}
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-orange-700 to-orange-600 transition-transform -translate-x-full group-hover:translate-x-0"></div>
              </Button>
            </form>

            <div className="mt-10 pt-8 border-t border-slate-50 flex flex-col items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
                <UserCheck className="h-3.5 w-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Secure Session Monitoring Active</span>
              </div>
              <p className="text-sm text-slate-500 font-medium">
                New officer?{' '}
                <Link to="/signup" className="text-orange-600 font-bold hover:underline">Request Credentials</Link>
              </p>
            </div>
          </div>
        </div>

        {/* System Info */}
        <div className="flex justify-center gap-8 mt-10">
          <div className="flex items-center gap-2 opacity-40">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-900"></span>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">FIPS 140-2</span>
          </div>
          <div className="flex items-center gap-2 opacity-40">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-900"></span>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">AES-256</span>
          </div>
          <div className="flex items-center gap-2 opacity-40">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-900"></span>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">SOC2 COMPLIANT</span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Login
