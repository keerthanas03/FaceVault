// MonitorArrival page hosts the live recognition stream and alert placeholders.
import { useEffect, useState } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'

const getEventColor = (type) => {
  const colors = {
    'success': { bg: '#D1FAE5', text: '#10B981', border: '#10B981', dot: '#10B981' },
    'info': { bg: '#DBEAFE', text: '#3B82F6', border: '#3B82F6', dot: '#3B82F6' },
    'warning': { bg: '#FEF3C7', text: '#F59E0B', border: '#F59E0B', dot: '#F59E0B' },
  }
  return colors[type] || colors.info
}

const MonitorArrival = () => {
  const [events, setEvents] = useState([])
  const { user } = useAuth()

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/monitor-arrival/events', {
          params: {
            branch: user?.branch || undefined,
          },
        })
        if (response.data?.success && Array.isArray(response.data.events)) {
          setEvents(response.data.events)
        }
      } catch (_) {
        // keep empty / static state on error
      }
    }

    fetchEvents()
  }, [])

  return (
    <Layout title="Monitor Customer Arrivals">
      <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-[#1A1A1A]">Live Recognition Feed</h2>
          <p className="text-sm text-[#5E5E5E]">Real-time monitoring across all kiosks</p>
        </div>
        <Button variant="primary">Start Recognition</Button>
      </div>
      
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-[#F2D7C9] bg-[#FFF7ED]/30">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#1A1A1A]">Camera Stream</h3>
              <span className="text-xs text-[#5E5E5E]">Status: Active</span>
            </div>
          </div>
          <div className="h-80 bg-gradient-to-br from-[#E8F0FF] to-[#F3E8FF] flex items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-[#3B82F6]/20 flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-[#3B82F6]"></div>
              </div>
              <p className="font-bold text-[#1A1A1A] mb-2">AI Recognition Active</p>
              <p className="text-sm text-[#5E5E5E]">Camera #2 - Main Entrance</p>
              <div className="mt-4 inline-flex items-center px-3 py-1 rounded-full bg-[#10B981]/10 text-[#10B981] text-xs font-semibold">
                <div className="w-2 h-2 rounded-full bg-[#10B981] mr-2 animate-pulse"></div>
                Live Feed
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-[#F2D7C9] bg-[#FFF7ED]/30">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#1A1A1A]">Recognition Events</h3>
              <span className="text-xs text-[#5E5E5E]">Live updates</span>
            </div>
          </div>
          <div className="p-6 space-y-4">
            {(events.length ? events : []).map((item) => {
              const colors = getEventColor(item.type)
              return (
                <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors duration-200">
                  <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ backgroundColor: colors.dot }}></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[#1A1A1A]">{item.event}</p>
                    <p className="text-xs text-[#5E5E5E] mt-1">{item.time}</p>
                  </div>
                  <span 
                    className="inline-flex px-2 py-1 text-xs font-semibold rounded-full border"
                    style={{
                      backgroundColor: colors.bg,
                      color: colors.text,
                      borderColor: colors.border
                    }}
                  >
                    {item.type}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="px-6 py-4 border-t border-[#F2D7C9] bg-[#F3E8FF]/30">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#8B5CF6] animate-pulse"></div>
              <p className="text-xs text-[#8B5CF6] font-medium">Real-time alert routing enabled</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Layout>
  )
}

export default MonitorArrival
