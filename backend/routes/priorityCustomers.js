const express = require('express')
const { getPriorityCustomers, createPriorityCustomer } = require('../controllers/priorityCustomersController')

const router = express.Router()

router.get('/', getPriorityCustomers)
router.post('/', createPriorityCustomer)

module.exports = router
