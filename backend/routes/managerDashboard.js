const express = require('express')
const { getManagerDashboard } = require('../controllers/managerDashboardController')

const router = express.Router()

router.get('/', getManagerDashboard)

module.exports = router
