// Login page provides entry point into FaceVault without sidebar context.
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import axios from 'axios'
import Input from '../../components/Input'
import Button from '../../components/Button'
import { useAuth } from '../../context/AuthContext'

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
          fullName: employee?.full_name,
          role: employee?.role,
          branch: employee?.branch,
          accessToken: session?.access_token,
        }

        login(userPayload)
        navigate('/dashboard')
      } else {
        alert(response.data?.message || 'Login failed')
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F0F9FF] via-[#FFF7ED] to-[#F3E8FF] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo and Brand Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6] shadow-xl mb-4">
            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6]"></div>
            </div>
          </div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#5E5E5E] font-bold mb-2">FaceVault</p>
          <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">Welcome Back</h1>
          <p className="text-sm text-[#5E5E5E]">Secure access to the customer intelligence system</p>
        </div>

        {/* Login Form Card */}
        <div className="bg-white rounded-2xl border border-[#F2D7C9] shadow-xl overflow-hidden">
          <div className="px-8 py-6 bg-gradient-to-r from-[#DBEAFE]/30 to-[#E0E7FF]/30 border-b border-[#F2D7C9]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#3B82F6]/20 flex items-center justify-center">
                <div className="w-5 h-5 rounded-full bg-[#3B82F6]"></div>
              </div>
              <div>
                <h2 className="font-bold text-[#1A1A1A]">Admin Login</h2>
                <p className="text-xs text-[#5E5E5E]">Enter your credentials</p>
              </div>
            </div>
          </div>

          <div className="p-8">
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="admin@facevault.ai"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="w-4 h-4 rounded border-[#F2D7C9] text-[#3B82F6] focus:ring-[#3B82F6]/20" />
                  <span className="text-sm text-[#5E5E5E]">Remember me</span>
                </label>
                <button type="button" className="text-sm text-[#3B82F6] font-medium hover:text-[#2563EB]">
                  Forgot password?
                </button>
              </div>

              <Button type="submit" className="w-full">
                Sign In
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-[#F2D7C9]">
              <div className="text-center">
                <p className="text-sm text-[#5E5E5E]">Secure login enabled</p>
                <p className="text-xs text-[#10B981] mt-2">Your session is protected with 256-bit encryption</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sign Up Link */}
        <div className="text-center mt-8">
          <p className="text-sm text-[#5E5E5E]">
            New to the platform?{' '}
            <Link to="/signup" className="text-[#3B82F6] font-bold hover:text-[#2563EB] transition-colors duration-200">
              Create an account
            </Link>
          </p>
        </div>

        {/* Security Badges */}
        <div className="text-center mt-8">
          <div className="flex items-center justify-center gap-6 text-xs text-[#5E5E5E]">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-[#10B981]"></div>
              <span>256-bit Encryption</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-[#3B82F6]"></div>
              <span>2FA Enabled</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-[#8B5CF6]"></div>
              <span>Audited</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
