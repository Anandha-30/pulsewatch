const express = require('express');
const router = express.Router();

const {
  getDashboardSummary,
} = require('../controllers/checkController');

router.get('/', getDashboardSummary);

module.exports = router;
