// Signup page allows administrators to create FaceVault accounts.
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import axios from 'axios'
import Input from '../../components/Input'
import Button from '../../components/Button'
import { useAuth } from '../../context/AuthContext'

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
    'Manali', 'Manali New Town', 'Manjambakkam', 'Mannadi', 'Mathur (Mathur MMDA, Periya Mathur, China Mathur)',
    'North Madras', 'Minjur', 'Moolakadai', 'Naravarikuppam', 'New Washermenpet',
    'Old Washermenpet', 'Otteri', 'Park Town', "Parry's Corner", 'Pattalam', 'Perambur',
    'Periamet', 'Ponniammanmedu', 'Pulianthope', 'Puzhal', 'Red Hills', 'Royapuram',
    'Selavoyal', 'Sembiam', 'Surapet', 'T.V.K. Nagar', 'Tiruvottiyur', 'Tondiarpet',
    'Vallalar Nagar', 'Villivakkam', 'Vyasarpadi',
    'Adambakkam', 'Adyar', 'Alandur', 'Besant Nagar', 'Chetpet', 'Chromepet',
    'Egmore', 'Gopalapuram', 'Guindy', 'Hastinapuram', 'Injambakkam', 'Irumbuliyur',
    'Kadaperi', 'Keelkattalai', 'Kolappakkam', 'Kottivakkam', 'Kovilambakkam',
    'Madipakkam', 'Mambakkam', 'Medavakkam', 'Mudichur', 'Mylapore', 'Nagalkeni',
    'Nanganallur', 'Neelankarai', 'Palavakkam', 'Pallavaram', 'Pallikaranai', 'Pammal',
    'Pazhavanthangal', 'Peerkankaranai', 'Perungalathur', 'Perungudi', 'Pozhichur',
    'Pudupet', 'Saidapet', 'Selaiyur', 'Sholinganallur', 'Tambaram', 'Taramani',
    'Teynampet', 'Thiruvanmiyur', 'Thoraipakkam', 'Thousand Lights', 'Triplicane',
    'T. Nagar', 'Vandalur', 'Varadharajapuram', 'Velachery', 'West Mambalam',
    'Alapakkam', 'Alwarthirunagar', 'Ambattur', 'Aminjikarai', 'Arumbakkam', 'Ashok Nagar',
    'Avadi', 'Ayanavaram', 'Ayappakkam', 'CMDA Colony', 'Defence Colony', 'Gerugambakkam',
    'Iyyapanthangal', 'Karambakkam', 'K.K. Nagar', 'Korattur', 'Kovur', 'Koyambedu',
    'Kundrathur', 'Maduravoyal', 'Mangadu', 'Mannurpet', 'M.G.R. Garden', 'M.G.R. Nagar',
    'Mogappair', 'Mowlivakkam', 'Mugalivakkam', 'Nandambakkam', 'Nerkundrum', 'Nesapakkam',
    'Nolambur', 'Padi', 'Pattabiram', 'Poonamallee', 'Porur', 'Pudur', 'Ramapuram',
    'Saligramam', 'Sikkarayapuram', 'Thirumangalam', 'Thirumazhisai', 'Thirumullaivayal',
    'Thirunindravur', 'Thiruverkadu', 'Vadapalani', 'Valasaravakkam', 'Virugambakkam',
    'Athipattu', 'Gummidipoondi', 'Pazhaverkadu', 'Ponneri',
  ]

  const roleOptions = [
    'Branch Manager',
    'Assistant Branch Manager',
    'Customer Relationship Officer',
    'Cashier / Teller',
    'Loan Officer',
    'KYC & Compliance Officer',
    'Priority Banking Manager',
    'ATM & Card Service Officer',
    'IT Support Officer',
    'Back-Office Operations Staff',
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
      const response = await axios.post('http://localhost:5000/api/auth/signup', {
        fullName,
        email,
        password,
        role,
        branch: branchToSend,
      })

      if (response.data?.success) {
        const userPayload = {
          fullName,
          email,
          role,
          branch: branchToSend,
        }
        login(userPayload)
        navigate('/dashboard')
      } else {
        alert(response.data?.message || 'Signup failed')
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F0F9FF] via-[#FFF7ED] to-[#F3E8FF] flex items-center justify-center px-4">
      <div className="w-full max-w-xl">
        {/* Logo and Brand Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6] shadow-xl mb-4">
            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6]"></div>
            </div>
          </div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#5E5E5E] font-bold mb-2">FaceVault</p>
          <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">Create Account</h1>
          <p className="text-sm text-[#5E5E5E]">Provision secure access for bank teams</p>
        </div>

        {/* Signup Form Card */}
        <div className="bg-white rounded-2xl border border-[#F2D7C9] shadow-xl overflow-hidden">
          <div className="px-8 py-6 bg-gradient-to-r from-[#F3E8FF]/30 to-[#EDE9FE]/30 border-b border-[#F2D7C9]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#8B5CF6]/20 flex items-center justify-center">
                <div className="w-5 h-5 rounded-full bg-[#8B5CF6]"></div>
              </div>
              <div>
                <h2 className="font-bold text-[#1A1A1A]">Admin Registration</h2>
                <p className="text-xs text-[#5E5E5E]">Create your FaceVault account</p>
              </div>
            </div>
          </div>

          <div className="p-8">
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Input
                    label="Full Name"
                    placeholder="Enter your full name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                    Role
                  </label>
                  <select
                    className="w-full px-4 py-3 rounded-lg border border-[#F2D7C9] bg-white text-[#1A1A1A] placeholder-[#5E5E5E] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20 focus:border-[#8B5CF6] transition-colors duration-200"
                    required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="">Select Role</option>
                    {roleOptions.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="your.email@facevault.ai"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                  Branch (Tamil Nadu District)
                </label>
                <select
                  className="w-full px-4 py-3 rounded-lg border border-[#F2D7C9] bg-white text-[#1A1A1A] placeholder-[#5E5E5E] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20 focus:border-[#8B5CF6] transition-colors duration-200"
                  required
                  value={branch}
                  onChange={(e) => {
                    setBranch(e.target.value)
                    setChennaiArea('')
                  }}
                >
                  <option value="">Select Branch</option>
                  {tamilNaduDistricts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>

              {branch === 'Chennai' && (
                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-2">
                    Chennai Branch Area
                  </label>
                  <select
                    className="w-full px-4 py-3 rounded-lg border border-[#F2D7C9] bg-white text-[#1A1A1A] placeholder-[#5E5E5E] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20 focus:border-[#8B5CF6] transition-colors duration-200"
                    required
                    value={chennaiArea}
                    onChange={(e) => setChennaiArea(e.target.value)}
                  >
                    <option value="">Select Chennai Area</option>
                    {chennaiAreas.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              
              <div>
                <Input
                  label="Password"
                  type="password"
                  placeholder="Create a secure password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              
              <div>
                <Input
                  label="Confirm Password"
                  type="password"
                  placeholder="Confirm your secure password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              <div className="p-4 rounded-lg bg-[#F3F4F6] border border-[#F2D7C9]">
                <p className="text-xs text-[#5E5E5E] mb-2">Password requirements:</p>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#5E5E5E]">
                    <div className="w-2 h-2 rounded-full bg-[#10B981]"></div>
                    <span>At least 8 characters</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#5E5E5E]">
                    <div className="w-2 h-2 rounded-full bg-[#10B981]"></div>
                    <span>Contains uppercase and lowercase</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#5E5E5E]">
                    <div className="w-2 h-2 rounded-full bg-[#10B981]"></div>
                    <span>Includes numbers and special characters</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" className="w-4 h-4 rounded border-[#F2D7C9] text-[#8B5CF6] focus:ring-[#8B5CF6]/20" />
                <span className="text-sm text-[#5E5E5E]">
                  I agree to the{' '}
                  <button type="button" className="text-[#8B5CF6] font-medium hover:text-[#7C3AED]">
                    Terms of Service
                  </button>{' '}
                  and{' '}
                  <button type="button" className="text-[#8B5CF6] font-medium hover:text-[#7C3AED]">
                    Privacy Policy
                  </button>
                </span>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white font-semibold py-4 rounded-xl shadow-lg transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-[#F2D7C9] bg-gradient-to-r from-[#D1FAE5]/20 to-[#DBEAFE]/20 rounded-lg">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></div>
                  <p className="text-sm font-medium text-[#10B981]">Account creation successful</p>
                  <div className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></div>
                </div>
                <p className="text-xs text-[#5E5E5E]">You&apos;ll receive a confirmation email shortly</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sign In Link */}
        <div className="text-center mt-8">
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-white/60 backdrop-blur-sm rounded-full border border-white/40 shadow-sm">
            <p className="text-sm text-[#5E5E5E]">
              Already have credentials?{' '}
            </p>
            <Link to="/login" className="text-[#8B5CF6] font-bold hover:text-[#7C3AED] transition-colors duration-200">
              Sign in here
            </Link>
          </div>
        </div>

        {/* Security Badges */}
        <div className="text-center mt-8">
          <div className="inline-flex items-center gap-6 px-6 py-3 bg-white/40 backdrop-blur-sm rounded-full border border-white/30">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#10B981] shadow-sm"></div>
              <span className="text-xs font-medium text-[#5E5E5E]">SOC 2 Compliant</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#8B5CF6] shadow-sm"></div>
              <span className="text-xs font-medium text-[#5E5E5E]">GDPR Ready</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#F59E0B] shadow-sm"></div>
              <span className="text-xs font-medium text-[#5E5E5E]">ISO 27001</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Signup
