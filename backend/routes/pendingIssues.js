const express = require('express')
const { getPendingIssues } = require('../controllers/pendingIssuesController')

const router = express.Router()

router.get('/', getPendingIssues)

module.exports = router
