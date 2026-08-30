import { useEffect, useState, useRef } from 'react'
import axios from 'axios'
import { useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import Button from '../components/Button'
import Input from '../components/Input'
import { X, Camera, ShieldCheck, Fingerprint, RefreshCw, AlertCircle, Clock, Calendar, BookmarkCheck } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const CustomerDetails = () => {
  const [customer, setCustomer] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [showNoteModal, setShowNoteModal] = useState(false)
  const [showBioModal, setShowBioModal] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const [registering, setRegistering] = useState(false)
  const [newNote, setNewNote] = useState({ title: '', description: '', category: 'General' })

  const { id } = useParams()
  const videoRef = useRef(null)
  const canvasRef = useRef(null)

  const [errorDetails, setErrorDetails] = useState('')
  const [pendingRequests, setPendingRequests] = useState([])

  useEffect(() => {
    fetchCustomer()
  }, [id])

  const fetchCustomer = async () => {
    if (!id || id === 'undefined') {
      setNotFound(true)
      setErrorDetails('No specific customer ID was provided in the URL.')
      return
    }
    try {
      const response = await axios.get(`http://localhost:5000/api/customers/${id}`, {
        headers: { Authorization: `Bearer ${user?.accessToken}` }
      })
      if (response.data?.success) {
        setCustomer(response.data.customer)
        setNotFound(false)
        fetchPendingRequests(response.data.customer.name)
      } else {
        setNotFound(true)
        setErrorDetails(response.data?.message || 'Server returned a failure status.')
      }
    } catch (err) {
      setNotFound(true)
      setErrorDetails(err.response?.data?.message || err.message)
    }
  }

  const fetchPendingRequests = async (customerName) => {
    try {
      const resp = await axios.get('http://localhost:5000/api/requests', {
        headers: { Authorization: `Bearer ${user?.accessToken}` }
      })
      // Filtering for this specific customer record
      if (resp.data.success) {
        const filtered = resp.data.requests.filter(req =>
          req.customer?.toLowerCase() === customerName?.toLowerCase()
        )
        setPendingRequests(filtered)
      }
    } catch (err) {
      console.error("Backlog Sync Error:", err)
    }
  }

  const formatVisitTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).replace(',', ' @');
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 400, height: 400 } })
      setIsStreaming(true)
      // Wait for the video element to render before attaching stream
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
      }, 100)
    } catch (err) {
      alert("Camera access denied.")
    }
  }

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop())
      videoRef.current.srcObject = null
      setIsStreaming(false)
    }
  }

  const handleFaceRegister = async () => {
    if (!videoRef.current || !isStreaming) return
    setRegistering(true)

    try {
      const canvas = canvasRef.current
      const video = videoRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      canvas.getContext('2d').drawImage(video, 0, 0)

      const imageData = canvas.toDataURL('image/jpeg')

      // Detect face and get token
      const detectRes = await axios.post('http://localhost:5000/api/recognition/detect', {
        image_base64: imageData
      }, {
        headers: { Authorization: `Bearer ${user?.accessToken}` }
      })

      if (detectRes.data.success && detectRes.data.faces.length > 0) {
        const token = detectRes.data.faces[0].face_token

        // Update customer with face_token
        await axios.put(`http://localhost:5000/api/customers/${id}`, {
          face_token: token
        }, {
          headers: { Authorization: `Bearer ${user?.accessToken}` }
        })

        alert("Biometric signature registered successfully!")
        setShowBioModal(false)
        stopCamera()
        fetchCustomer()
      } else {
        alert("No face detected. Please adjust lighting and try again.")
      }
    } catch (error) {
      console.error("Registration Error:", error)
      const errorMsg = error.response?.data?.message || error.message || "Unknown error"
      alert(`Registration failed: ${errorMsg}`)
    } finally {
      setRegistering(false)
    }
  }

  if (notFound) {
    return (
      <Layout title="System Error">
        <div className="premium-card p-12 text-center">
          <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-100">
            <AlertCircle className="h-10 w-10 text-rose-500" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Record Access Denied</h2>
          <p className="text-slate-500 mt-3 max-w-md mx-auto">
            The target identifier <code className="bg-slate-100 px-2 py-0.5 rounded text-rose-600 font-mono text-xs">{id}</code> could not be matched with any secure Dossier in our vault.
          </p>
          {errorDetails && (
            <div className="mt-4 p-3 bg-slate-900 rounded-xl">
              <p className="text-[10px] font-mono text-slate-400 uppercase mb-1">Error Signal</p>
              <p className="text-xs font-mono text-amber-400">{errorDetails}</p>
            </div>
          )}
          <div className="mt-8 flex justify-center gap-4">
            <Button variant="secondary" onClick={() => window.location.href = '/customers'}>Return to Registry</Button>
            <Button variant="primary" onClick={fetchCustomer}>Retry Handshake</Button>
          </div>
        </div>
      </Layout>
    )
  }

  if (!customer) return null

  const initials = customer.name.split(' ').map(n => n[0]).join('').toUpperCase()

  return (
    <Layout title="Customer Intelligence" subtitle={`Managing profile for ${customer.name}`}>
      <div className="space-y-8 pb-20">
        {/* Header Action Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-orange-50/30 p-6 rounded-3xl border border-orange-100">
          <div className="flex items-center gap-5">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 text-white flex items-center justify-center text-3xl font-black shadow-xl shadow-orange-200 ring-4 ring-white">
              {initials}
            </div>
            <div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">{customer.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="px-3 py-0.5 bg-orange-100 text-orange-700 text-[10px] font-black uppercase tracking-widest rounded-full">#{customer.account_no}</span>
                <span className={`px-3 py-0.5 ${customer.face_token ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'} text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1`}>
                  {customer.face_token ? <Fingerprint className="h-3 w-3" /> : null}
                  {customer.face_token ? 'Bio-Linked' : 'No Bio-Link'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setShowBioModal(true)} className="gap-2">
              <Fingerprint className="h-4 w-4" /> Register Biometrics
            </Button>
            <Button variant="primary" onClick={() => setShowNoteModal(true)}>Update Portfolio</Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-8">
            <div className="premium-card p-0 overflow-hidden">
              <div className="px-8 py-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <Fingerprint className="h-5 w-5 text-orange-600" /> Bio-Signature Profile
                </h3>
                {customer.face_token && <ShieldCheck className="h-5 w-5 text-emerald-600" />}
              </div>
              <div className="p-8 grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Global Status</p>
                  <div className="flex flex-col gap-3">
                    <div className="flex justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <span className="text-sm font-bold text-slate-600">Relationship Segment</span>
                      <span className="text-sm font-black text-orange-600">{customer.segment}</span>
                    </div>
                    <div className="flex justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <span className="text-sm font-bold text-slate-600">Active Status</span>
                      <span className="text-sm font-black text-emerald-600">{customer.status}</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Contact Intelligence</p>
                  <div className="space-y-2">
                    <p className="text-sm font-bold text-slate-900">{customer.email || 'N/A'}</p>
                    <p className="text-xs font-medium text-slate-500">{customer.phone || 'N/A'}</p>
                    <p className="text-xs font-medium text-slate-500 mt-2">{customer.address || 'Chennai, India'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Service Backlog */}
            <div className="premium-card p-0 overflow-hidden">
              <div className="px-8 py-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 flex items-center gap-2 uppercase tracking-tight text-sm">
                  <BookmarkCheck className="h-4 w-4 text-orange-600" /> Pending Service Requests
                </h3>
              </div>
              <div className="p-0">
                {pendingRequests.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No active requests found for this session</p>
                  </div>
                ) : (
                  pendingRequests.map((req, idx) => (
                    <div key={req.id} className={`p-6 flex items-center justify-between ${idx !== 0 ? 'border-t border-slate-50' : ''} hover:bg-slate-50/50 transition-colors`}>
                      <div className="flex items-start gap-4">
                        <div className={`mt-1 h-2 w-2 rounded-full ${req.priority === 'high' || req.priority === 'critical' ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]' : 'bg-amber-400'}`}></div>
                        <div>
                          <p className="text-sm font-black text-slate-900 tracking-tight">{req.description || req.status}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="flex items-center gap-1 text-[10px] font-black text-slate-400 uppercase tracking-tighter bg-slate-100 px-2 py-0.5 rounded">
                              <Clock className="h-3 w-3" /> {formatVisitTime(req.created_at)}
                            </span>
                            <span className="text-[10px] font-black text-orange-600 uppercase tracking-tighter bg-orange-50 px-2 py-0.5 rounded border border-orange-100">
                              {req.department} Unit
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="block text-[10px] font-black text-slate-900 uppercase mb-1">{req.status}</span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest ${req.priority === 'high' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'}`}>
                          {req.priority} Priority
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Visit Analytics */}
            <div className="premium-card p-8">
              <h3 className="font-bold text-slate-900 mb-6 uppercase tracking-wider text-sm">Engagement Analytics</h3>
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center p-6 bg-orange-50/30 rounded-3xl border border-orange-100">
                  <p className="text-2xl font-black text-slate-900">47</p>
                  <p className="text-[10px] font-bold text-orange-600 uppercase mt-1">Total Visits</p>
                </div>
                <div className="text-center p-6 bg-amber-50/30 rounded-3xl border border-amber-100">
                  <p className="text-2xl font-black text-slate-900">38m</p>
                  <p className="text-[10px] font-bold text-amber-600 uppercase mt-1">Avg Duration</p>
                </div>
                <div className="text-center p-6 bg-emerald-50/30 rounded-3xl border border-emerald-100">
                  <p className="text-2xl font-black text-slate-900">4.8</p>
                  <p className="text-[10px] font-bold text-emerald-600 uppercase mt-1">NPS Score</p>
                </div>
              </div>
            </div>
          </div>

          {/* Interaction Logs */}
          <div className="space-y-8">
            <div className="premium-card p-6">
              <h3 className="font-bold text-slate-900 mb-6 text-sm uppercase tracking-widest">Recent Context</h3>
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 group hover:border-orange-200 transition-colors">
                  <p className="text-xs font-bold text-orange-600 mb-1">Portfolio Review</p>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">Customer requested update on long-term deposits and interest rate revision.</p>
                  <p className="text-[10px] text-slate-400 mt-3 flex items-center gap-1 font-bold">2 Days Ago</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-bold text-slate-600 mb-1">KYC Sync</p>
                  <p className="text-xs text-slate-500 font-medium">Identity verification status marked as HIGH FIDELITY.</p>
                </div>
                <Button variant="ghost" className="w-full text-xs font-bold text-orange-600 py-4">Show All Context</Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Biometric Registration Modal */}
      <AnimatePresence>
        {showBioModal && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-[100] p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[40px] shadow-2xl w-full max-w-xl overflow-hidden border border-white/20"
            >
              <div className="p-10 text-center space-y-6">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">Biometric Enrollment</h3>
                  <p className="text-sm font-medium text-slate-500 mt-2">Linking {customer.name}'s face to Secure Core Vault.</p>
                </div>

                <div className="aspect-square w-full max-w-[320px] mx-auto relative rounded-[32px] overflow-hidden bg-slate-900 border-4 border-slate-100 shadow-2xl">
                  {isStreaming ? (
                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover grayscale brightness-110" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-slate-600">
                      <Camera className="h-12 w-12 opacity-20" />
                    </div>
                  )}
                  {/* Viewfinder Overlay */}
                  <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-64 border-2 border-orange-500/50 rounded-full border-dashed animate-pulse"></div>
                  <canvas ref={canvasRef} className="hidden" />
                </div>

                <div className="flex gap-4">
                  {!isStreaming ? (
                    <Button variant="primary" className="flex-1 py-4" onClick={startCamera}>
                      Activate Neural Uplink
                    </Button>
                  ) : (
                    <Button variant="accent" className="flex-1 py-4" onClick={handleFaceRegister} disabled={registering}>
                      {registering ? <RefreshCw className="animate-spin mr-2" /> : <ShieldCheck className="mr-2" />}
                      {registering ? 'Processing Signal...' : 'Confirm Bio-Signature'}
                    </Button>
                  )}
                  <Button variant="secondary" className="px-8" onClick={() => { stopCamera(); setShowBioModal(false); }}>Cancel</Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Standard Portfolio Modal Placeholder */}
      <AnimatePresence>
        {showNoteModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white rounded-3xl p-8 max-w-md w-full">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Update Portfolio Context</h3>
                <X className="cursor-pointer" onClick={() => setShowNoteModal(false)} />
              </div>
              <div className="space-y-4">
                <Input label="Context Title" placeholder="EX: Loan Enquiry" />
                <textarea className="w-full rounded-2xl border border-slate-200 p-4 text-sm" rows={4} placeholder="Detailed notes..."></textarea>
                <Button variant="primary" className="w-full py-4" onClick={() => setShowNoteModal(false)}>Save to Secure Core</Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Layout>
  )
}

export default CustomerDetails
