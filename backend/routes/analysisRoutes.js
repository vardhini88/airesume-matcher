const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { analyzeResume, getUserReports, deleteReport } = require('../controllers/analysisController');

router.post('/analyze', protect, upload.single('resume'), analyzeResume);
router.get('/history', protect, getUserReports);
router.delete('/:id', protect, deleteReport);

module.exports = router;