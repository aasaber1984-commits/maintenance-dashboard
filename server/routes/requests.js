const express = require('express');
const {
  getAllRequests,
  getRequest,
  createRequest,
  updateRequest,
  deleteRequest,
  addComment
} = require('../controllers/requestController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', getAllRequests);
router.get('/:id', getRequest);
router.post('/', auth, createRequest);
router.put('/:id', auth, authorize('admin', 'manager'), updateRequest);
router.delete('/:id', auth, authorize('admin'), deleteRequest);
router.post('/:id/comments', auth, addComment);

module.exports = router;
