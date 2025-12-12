// EmployeeManagement page for listing and adding bank employees
import { useEffect, useState } from 'react'
import axios from 'axios'
import Layout from '../components/Layout'
import Button from '../components/Button'
import Input from '../components/Input'
import { useAuth } from '../context/AuthContext'
import { Plus, Search, User, Mail, Shield, MapPin, X, Download } from 'lucide-react'

const EmployeeManagement = () => {
    const [employees, setEmployees] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [showModal, setShowModal] = useState(false)
    const [saving, setSaving] = useState(false)
    const [newEmployee, setNewEmployee] = useState({
        name: '',
        email: '',
        role: 'Employee',
        branch: '',
        password: ''
    })
    const { user } = useAuth()

    useEffect(() => {
        fetchEmployees()
    }, [user?.branch])

    useEffect(() => {
        if (user?.branch) {
            setNewEmployee(prev => ({ ...prev, branch: user.branch }))
        }
    }, [user?.branch])

    const fetchEmployees = async () => {
        try {
            setLoading(true)
            const response = await axios.get('http://localhost:5000/api/employee-management', {
                params: {
                    branch: user?.branch || undefined,
                },
            })

            if (response.data?.success && Array.isArray(response.data.employees)) {
                setEmployees(response.data.employees)
            }
        } catch (_) {
            // keep empty state on error
        } finally {
            setLoading(false)
        }
    }

    const handleAddEmployee = async (e) => {
        e.preventDefault()
        setSaving(true)

        try {
            const response = await axios.post('http://localhost:5000/api/employee-management', newEmployee)

            if (response.data?.success) {
                alert('Employee added successfully!')
                setShowModal(false)
                setNewEmployee({
                    name: '',
                    email: '',
                    role: 'Employee',
                    branch: user?.branch || '',
                    password: ''
                })
                fetchEmployees()
            } else {
                alert('Failed to add employee: ' + response.data?.message)
            }
        } catch (error) {
            alert('Failed to add employee. Please try again.')
        } finally {
            setSaving(false)
        }
    }

    const handleExportCSV = () => {
        if (employees.length === 0) {
            alert('No data to export')
            return
        }

        const headers = ['Name', 'Email', 'Role', 'Branch', 'Status']
        const csvRows = [
            headers.join(','),
            ...employees.map(emp => [
                emp.name,
                emp.email,
                emp.role,
                emp.branch,
                emp.status || 'Active'
            ].join(','))
        ]

        const csvContent = csvRows.join('\n')
        const blob = new Blob([csvContent], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `employees_list_${new Date().toISOString().split('T')[0]}.csv`
        link.click()
        URL.revokeObjectURL(url)
    }

    const filteredEmployees = employees.filter(emp =>
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.role.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <Layout title="Employee Management">
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-[#1A1A1A]">Staff Directory</h2>
                        <p className="text-sm text-[#5E5E5E]">Manage access and roles for branch staff</p>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="secondary" onClick={handleExportCSV} className="flex items-center gap-2">
                            <Download className="h-4 w-4" />
                            Export List
                        </Button>
                        <Button variant="primary" onClick={() => setShowModal(true)} className="flex items-center gap-2">
                            <Plus className="h-4 w-4" />
                            Add Employee
                        </Button>
                    </div>
                </div>

                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#9CA3AF]" />
                    <input
                        type="text"
                        placeholder="Search employees by name, email or role..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#F2D7C9] focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/20 focus:border-[#FF8C00]"
                    />
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FF8C00] mx-auto"></div>
                        <p className="mt-4 text-[#5E5E5E]">Loading directory...</p>
                    </div>
                ) : filteredEmployees.length === 0 ? (
                    <div className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-12 text-center">
                        <div className="w-16 h-16 bg-[#F3F4F6] rounded-full flex items-center justify-center mx-auto mb-4">
                            <User className="h-8 w-8 text-[#9CA3AF]" />
                        </div>
                        <h3 className="text-lg font-bold text-[#1A1A1A]">No employees found</h3>
                        <p className="text-[#5E5E5E]">Try adjusting your search or add a new employee.</p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {filteredEmployees.map((employee) => (
                            <div key={employee.id} className="bg-white rounded-xl border border-[#F2D7C9] shadow-sm p-6 hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-full bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6] font-bold text-lg">
                                            {employee.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-[#1A1A1A]">{employee.name}</h3>
                                            <p className="text-xs text-[#5E5E5E]">{employee.role}</p>
                                        </div>
                                    </div>
                                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-[#D1FAE5] text-[#10B981] border border-[#10B981]">
                                        Active
                                    </span>
                                </div>

                                <div className="space-y-2 text-sm">
                                    <div className="flex items-center gap-2 text-[#5E5E5E]">
                                        <Mail className="h-4 w-4" />
                                        <span className="truncate">{employee.email}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[#5E5E5E]">
                                        <MapPin className="h-4 w-4" />
                                        <span>{employee.branch}</span>
                                    </div>
                                </div>

                                <div className="mt-4 pt-4 border-t border-[#F3F4F6] flex justify-end">
                                    <button className="text-xs font-medium text-[#3B82F6] hover:underline">
                                        View Details
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Add Employee Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F2D7C9] sticky top-0 bg-white">
                            <h3 className="text-lg font-bold text-[#1A1A1A]">Add New Employee</h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-[#5E5E5E] hover:text-[#1A1A1A] transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleAddEmployee} className="p-6 space-y-4">
                            <Input
                                label="Full Name"
                                value={newEmployee.name}
                                onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                                required
                                icon={<User className="h-5 w-5 text-gray-400" />}
                            />

                            <Input
                                label="Email Address"
                                type="email"
                                value={newEmployee.email}
                                onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                                required
                                icon={<Mail className="h-5 w-5 text-gray-400" />}
                            />

                            <Input
                                label="Password"
                                type="password"
                                value={newEmployee.password}
                                onChange={(e) => setNewEmployee({ ...newEmployee, password: e.target.value })}
                                required
                                placeholder="Initial password"
                                icon={<Shield className="h-5 w-5 text-gray-400" />}
                            />

                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-[#1A1A1A]">Role</label>
                                <div className="relative">
                                    <select
                                        value={newEmployee.role}
                                        onChange={(e) => setNewEmployee({ ...newEmployee, role: e.target.value })}
                                        className="w-full rounded-xl border border-[#F2D7C9] p-3 pl-10 text-sm text-[#1A1A1A] bg-white focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/20 focus:border-[#FF8C00] appearance-none"
                                    >
                                        <option>Employee</option>
                                        <option>Manager</option>
                                        <option>Admin</option>
                                    </select>
                                    <Shield className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                                </div>
                            </div>

                            <Input
                                label="Branch"
                                value={newEmployee.branch}
                                onChange={(e) => setNewEmployee({ ...newEmployee, branch: e.target.value })}
                                required
                                icon={<MapPin className="h-5 w-5 text-gray-400" />}
                            />

                            <div className="pt-2">
                                <Button
                                    type="submit"
                                    variant="primary"
                                    className="w-full flex justify-center py-3"
                                    disabled={saving}
                                >
                                    {saving ? 'Creating Account...' : 'Create Employee Account'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    )
}

export default EmployeeManagement
