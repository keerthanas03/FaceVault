// Express server entry point for FaceVault backend

const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')

dotenv.config()

const authRoutes = require('./routes/auth')
const dashboardRoutes = require('./routes/dashboard')
const monitorArrivalRoutes = require('./routes/monitorArrival')
const priorityCustomersRoutes = require('./routes/priorityCustomers')
const pendingIssuesRoutes = require('./routes/pendingIssues')
const pendingRequestsRoutes = require('./routes/pendingRequests')
const customersRoutes = require('./routes/customers')
const issuesManagementRoutes = require('./routes/issuesManagement')
const visitHistoryRoutes = require('./routes/visitHistory')
const notificationsRoutes = require('./routes/notifications')
const managerDashboardRoutes = require('./routes/managerDashboard')
const employeeManagementRoutes = require('./routes/employeeManagement')
const branchSettingsRoutes = require('./routes/branchSettings')
const customerAnalyticsRoutes = require('./routes/customerAnalytics')
const profileRoutes = require('./routes/profile')

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'facevault-backend' })
})

app.use('/api/auth', authRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/monitor-arrival', monitorArrivalRoutes)
app.use('/api/priority-customers', priorityCustomersRoutes)
app.use('/api/pending-issues', pendingIssuesRoutes)
app.use('/api/pending-requests', pendingRequestsRoutes)
app.use('/api/customers', customersRoutes)
app.use('/api/issues-management', issuesManagementRoutes)
app.use('/api/visit-history', visitHistoryRoutes)
app.use('/api/notifications', notificationsRoutes)
app.use('/api/manager-dashboard', managerDashboardRoutes)
app.use('/api/employee-management', employeeManagementRoutes)
app.use('/api/branch-settings', branchSettingsRoutes)
app.use('/api/customer-analytics', customerAnalyticsRoutes)
app.use('/api/profile', profileRoutes)

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`FaceVault backend running on port ${PORT}`)
})
