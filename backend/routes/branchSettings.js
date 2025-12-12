const express = require('express')
const { getBranchSettings, updateBranchSettings } = require('../controllers/branchSettingsController')

const router = express.Router()

router.get('/', getBranchSettings)
router.post('/', updateBranchSettings)

module.exports = router
