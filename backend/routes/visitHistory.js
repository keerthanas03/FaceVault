const express = require('express')
const { getVisitHistory } = require('../controllers/visitHistoryController')

const router = express.Router()

router.get('/', getVisitHistory)

module.exports = router
