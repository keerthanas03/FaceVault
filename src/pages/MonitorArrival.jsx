import { useEffect, useState, useRef } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'
import { Video, Camera, RefreshCw, UserCheck, ShieldAlert, Fingerprint, History } from 'lucide-react'

const getEventColor = (type) => {
  const colors = {
    'success': { bg: '#FFF7ED', text: '#EA580C', border: '#FFEDD5', dot: '#F97316' },
    'info': { bg: '#FEF3C7', text: '#D97706', border: '#FEF3C7', dot: '#F59E0B' },
    'warning': { bg: '#FFF1F2', text: '#E11D48', border: '#FFE4E6', dot: '#FB7185' },
    'match': { bg: '#ECFDF5', text: '#059669', border: '#D1FAE5', dot: '#10B981' },
  }
  return colors[type] || colors.info
}

const MonitorArrival = () => {
  const [events, setEvents] = useState([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [detectedFace, setDetectedFace] = useState(null)
  const [identifiedCustomer, setIdentifiedCustomer] = useState(null)

  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const { user } = useAuth()

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      setIsStreaming(true)
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
      }, 100)
    } catch (err) {
      console.error("Error accessing webcam:", err)
      alert("Could not access webcam. Please ensure permissions are granted.")
    }
  }

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks()
      tracks.forEach(track => track.stop())
      videoRef.current.srcObject = null
      setIsStreaming(false)
    }
  }

  const handleScan = async () => {
    if (!videoRef.current || !isStreaming) return;

    setScanning(true)
    setIdentifiedCustomer(null)
    try {
      // Capture frame from video
      const canvas = canvasRef.current
      const video = videoRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext('2d')
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

      const imageData = canvas.toDataURL('image/jpeg')

      // 1. Detect face
      const detectRes = await axios.post('http://localhost:5000/api/recognition/detect', {
        image_base64: imageData
      }, {
        headers: { Authorization: `Bearer ${user?.accessToken}` }
      })

      if (detectRes.data.success && detectRes.data.faces.length > 0) {
        const face = detectRes.data.faces[0]
        setDetectedFace(face)

        // 2. Identify customer
        const identifyRes = await axios.post('http://localhost:5000/api/recognition/identify', {
          face_token: face.face_token
        }, {
          headers: { Authorization: `Bearer ${user?.accessToken}` }
        })

        if (identifyRes.data.success && identifyRes.data.match) {
          const customerMatch = identifyRes.data.match
          setIdentifiedCustomer(customerMatch)

          // Add Match Event
          setEvents(prev => [{
            id: Date.now(),
            event: `VIP Verified: ${customerMatch.name} - Visit Logged to Secure Core`,
            time: 'Just now',
            type: 'match',
            customer: customerMatch
          }, ...prev])
        } else {
          // No match in database
          setEvents(prev => [{
            id: Date.now(),
            event: `Unregistered Face: ${face.attributes.gender.value}, ~${face.attributes.age.value} yrs`,
            time: 'Just now',
            type: 'info'
          }, ...prev])
        }
      } else {
        alert("No face detected in the frame.")
      }
    } catch (error) {
      console.error("Scan Error:", error)
      alert("Failed to process identification.")
    } finally {
      setScanning(false)
    }
  }

  return (
    <Layout title="Monitor Customer Arrivals" subtitle="Real-time biometric surveillance and identity verification">
      <div className="space-y-6">
        {/* Control Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 px-1">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-slate-900 rounded-2xl text-orange-500 shadow-xl shadow-slate-200">
              <Camera className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Neural Surveillance Feed</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="flex h-2 w-2 relative">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isStreaming ? 'bg-emerald-400' : 'bg-rose-400'}`}></span>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${isStreaming ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                </span>
                <p className="text-xs font-mono font-bold text-slate-400 tracking-wider">SEC_CAM_04 // <span className={isStreaming ? 'text-emerald-600' : 'text-rose-500'}>{isStreaming ? 'ONLINE' : 'OFFLINE'}</span></p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            {isStreaming ? (
              <Button variant="secondary" onClick={stopCamera} className="border-slate-200 text-slate-600 hover:bg-slate-50">Disconnect</Button>
            ) : (
              <Button variant="primary" onClick={startCamera} className="bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-200">Initialize Feed</Button>
            )}
            <Button
              variant="accent"
              onClick={handleScan}
              disabled={!isStreaming || scanning}
              className={`min-w-[160px] shadow-xl ${scanning ? 'shadow-orange-200' : 'shadow-orange-100'}`}
            >
              {scanning ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Fingerprint className="h-4 w-4 mr-2" />}
              {scanning ? 'Analyzing...' : 'Identify Subject'}
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          {/* Main Feed Container */}
          <div className="lg:col-span-2 space-y-6">
            <div className={`relative aspect-video rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 ${isStreaming ? 'shadow-orange-100 ring-4 ring-white' : 'shadow-slate-200 bg-slate-900'}`}>

              {/* Video Element */}
              {isStreaming ? (
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950">
                  <div className="w-full h-full absolute inset-0 opacity-20 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:50px_50px]"></div>
                  <div className="relative z-10 p-6 rounded-full bg-slate-900/50 backdrop-blur-md border border-slate-800 mb-4">
                    <Video className="h-10 w-10 text-slate-700" />
                  </div>
                  <p className="relative z-10 text-slate-500 font-mono text-sm tracking-widest">SIGNAL_LOST</p>
                </div>
              )}

              {/* HUD Overlay (Always Visible when Active) */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-0 p-6">
                  <div className="px-3 py-1 rounded bg-black/40 backdrop-blur border border-white/10 text-[10px] font-mono text-white/70">
                    ISO 800 • F/2.8 • 1/60
                  </div>
                </div>
                {isStreaming && (
                  <>
                    {/* Corners */}
                    <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-white/30 rounded-tl-lg"></div>
                    <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-white/30 rounded-tr-lg"></div>
                    <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-white/30 rounded-bl-lg"></div>
                    <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-white/30 rounded-br-lg"></div>

                    {/* Crosshair */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 opacity-50">
                      <div className="absolute top-1/2 left-0 w-full h-[1px] bg-white/50"></div>
                      <div className="absolute left-1/2 top-0 h-full w-[1px] bg-white/50"></div>
                    </div>

                    {/* REC Indicator */}
                    <div className="absolute top-6 right-6 flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.6)]"></div>
                      <span className="text-xs font-bold text-white tracking-widest drop-shadow-md">REC</span>
                    </div>

                    {/* Scanning Beam */}
                    {scanning && (
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-orange-500/20 to-transparent h-[15%] w-full animate-scan z-20 border-b border-orange-400/50 shadow-[0_0_20px_rgba(251,146,60,0.3)]"></div>
                    )}
                  </>
                )}
              </div>
              <canvas ref={canvasRef} className="hidden" />
            </div>

            {/* Identity Result Panel */}
            {identifiedCustomer && (
              <div className="bg-white rounded-2xl p-1 shadow-xl shadow-emerald-100/50 animate-in fade-in slide-in-from-bottom-4 duration-500 border border-emerald-100">
                <div className="bg-gradient-to-r from-emerald-50 to-white rounded-xl p-6 flex flex-col sm:flex-row items-center gap-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

                  <div className="relative">
                    <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center text-4xl font-black shadow-lg shadow-emerald-200 ring-4 ring-white">
                      {identifiedCustomer.name[0]}
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-slate-900 text-white p-1.5 rounded-lg border-2 border-white shadow-sm">
                      <UserCheck className="h-4 w-4" />
                    </div>
                  </div>

                  <div className="flex-1 text-center sm:text-left z-10 w-full">
                    <div className="flex flex-col sm:flex-row items-center sm:justify-between mb-2 gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-widest border border-emerald-200">
                          Verified Match
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">98.4% Confidence</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">{new Date().toLocaleTimeString()}</span>
                    </div>

                    <h3 className="text-3xl font-black text-slate-900 tracking-tight leading-none mb-2">{identifiedCustomer.name}</h3>

                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-6 gap-y-2 text-sm">
                      <div className="flex items-center gap-2 text-slate-600 font-medium">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-300"></span>
                        {identifiedCustomer.segment} Account
                      </div>
                      <div className="flex items-center gap-2 text-slate-600 font-medium">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-300"></span>
                        #{identifiedCustomer.account_no}
                      </div>
                    </div>
                  </div>

                  <div className="z-10 w-full sm:w-auto mt-4 sm:mt-0">
                    <Button
                      variant="primary"
                      onClick={() => window.location.href = `/customer-details/${identifiedCustomer.id}`}
                      className="w-full sm:w-auto shadow-emerald-200 hover:shadow-emerald-300 bg-emerald-600 hover:bg-emerald-700 border-none"
                    >
                      Open Dossier
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Activity Logs Panel */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col h-[600px]">
            <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-slate-400" />
                Detection Log
              </h3>
              <span className="text-[10px] font-bold bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">{events.length} Events</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar bg-slate-50/30">
              {events.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                  <div className="p-4 rounded-full bg-slate-100 mb-3">
                    <History className="h-6 w-6 text-slate-300" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-widest text-center">System Idle<br />No detections yet</p>
                </div>
              ) : (
                events.map((item) => (
                  <div key={item.id} className={`group relative p-4 rounded-2xl border transition-all duration-300 hover:shadow-md ${item.type === 'match' ? 'bg-white border-emerald-100 shadow-sm' : 'bg-white border-slate-100'}`}>
                    {item.type === 'match' && <div className="absolute left-0 top-4 bottom-4 w-1 bg-emerald-500 rounded-r-full"></div>}
                    <div className="flex justify-between items-start mb-1.5 pl-2">
                      <span className="font-mono text-[10px] font-bold text-slate-400 px-1.5 py-0.5 rounded bg-slate-100">{item.time}</span>
                      {item.type === 'match' ? (
                        <UserCheck className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <div className="h-1.5 w-1.5 rounded-full bg-slate-300 mt-1"></div>
                      )}
                    </div>
                    <p className="text-xs font-bold text-slate-800 leading-snug pl-2 group-hover:text-orange-600 transition-colors">
                      {item.event}
                    </p>
                  </div>
                ))
              )}
            </div>
            <div className="p-3 border-t border-slate-100 bg-white text-center">
              <button className="text-[10px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest transition-colors">Export Daily Logs</button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scan { 
          0% { top: -15%; opacity: 0; } 
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 115%; opacity: 0; } 
        }
        .animate-scan { animation: scan 2s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
      `}</style>
    </Layout>
  )
}

export default MonitorArrival
