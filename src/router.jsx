import { createBrowserRouter, Navigate } from 'react-router-dom'
import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import Dashboard from './pages/Dashboard'
import MonitorArrival from './pages/MonitorArrival'
import PriorityCustomers from './pages/PriorityCustomers'
import PendingIssues from './pages/PendingIssues'
import PendingRequests from './pages/PendingRequests'
import Customers from './pages/Customers'
import CustomerDetails from './pages/CustomerDetails'
import IssuesManagement from './pages/IssuesManagement'
import VisitHistory from './pages/VisitHistory'
import Notifications from './pages/Notifications'
import ManagerDashboard from './pages/ManagerDashboard'
import EmployeeManagement from './pages/EmployeeManagement'
import BranchSettings from './pages/BranchSettings'
import CustomerAnalytics from './pages/CustomerAnalytics'
import ProfileSettings from './pages/ProfileSettings'

const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/login', element: <Login /> },
  { path: '/signup', element: <Signup /> },
  { path: '/dashboard', element: <Dashboard /> },
  { path: '/monitor-arrival', element: <MonitorArrival /> },
  { path: '/priority-customers', element: <PriorityCustomers /> },
  { path: '/pending-issues', element: <PendingIssues /> },
  { path: '/pending-requests', element: <PendingRequests /> },
  { path: '/customers', element: <Customers /> },
  { path: '/customer-details', element: <Navigate to="/customers" replace /> },
  { path: '/customer-details/:id', element: <CustomerDetails /> },
  { path: '/issues-management', element: <IssuesManagement /> },
  { path: '/visit-history', element: <VisitHistory /> },
  { path: '/notifications', element: <Notifications /> },
  { path: '/manager-dashboard', element: <ManagerDashboard /> },
  { path: '/employee-management', element: <EmployeeManagement /> },
  { path: '/branch-settings', element: <BranchSettings /> },
  { path: '/customer-analytics', element: <CustomerAnalytics /> },
  { path: '/profile-settings', element: <ProfileSettings /> },
])

export default router
