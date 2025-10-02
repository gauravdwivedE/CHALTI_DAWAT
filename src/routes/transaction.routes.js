const router = require('express').Router()
const { createTransaction, getRecentTransactions, getAllTransactions, deleteTransaction, getCurrentWeekTransaction, todaysData, getTodaysData } = require('../controllers/transaction.controller')
const authentication = require('../middlewares/auth.middleware')

router.use(authentication)

router.post('/', createTransaction)
router.get("/", getAllTransactions)
router.delete("/:id", deleteTransaction)
router.get("/recent", getRecentTransactions)
router.get("/week", getCurrentWeekTransaction) 
router.get("/today", getTodaysData) 

module.exports = router