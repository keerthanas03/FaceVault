const express = require('express')
const { getCustomerAnalytics } = require('../controllers/customerAnalyticsController')

const router = express.Router()

router.get('/', getCustomerAnalytics)

module.exports = router
