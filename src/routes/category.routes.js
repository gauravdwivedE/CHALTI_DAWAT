const router = require('express').Router()
const { createCategory, getIncomeCategories, getExpenseCategories } = require("../controllers/category.controller");
const authentication = require('../middlewares/auth.middleware')


router.use(authentication)

router.post('/', createCategory);
router.get('/income', getIncomeCategories);
router.get('/expense' , getExpenseCategories);


module.exports = router