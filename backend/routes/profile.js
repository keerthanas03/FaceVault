const express = require('express')
const { getProfile, updateProfile, changePassword, updatePreferences } = require('../controllers/profileController')

const router = express.Router()

router.get('/', getProfile)
router.put('/', updateProfile)
router.post('/change-password', changePassword)
router.put('/preferences', updatePreferences)

module.exports = router
