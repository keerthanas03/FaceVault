const express = require('express')
const { getEvents } = require('../controllers/monitorArrivalController')

const router = express.Router()

router.get('/events', getEvents)

module.exports = router
