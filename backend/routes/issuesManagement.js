const express = require('express')
const { getIssues, createIssue } = require('../controllers/issuesManagementController')

const router = express.Router()

router.get('/', getIssues)
router.post('/', createIssue)

module.exports = router
