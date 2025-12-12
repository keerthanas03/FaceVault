const express = require('express')
const { getPendingRequests, createPendingRequest } = require('../controllers/pendingRequestsController')

const router = express.Router()

router.get('/', getPendingRequests)
router.post('/', createPendingRequest)

module.exports = router
