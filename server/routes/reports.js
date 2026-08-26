const express = require('express');
const MaintenanceRequest = require('../models/MaintenanceRequest');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get statistics
router.get('/stats', auth, authorize('admin', 'manager'), async (req, res) => {
  try {
    const total = await MaintenanceRequest.countDocuments();
    const pending = await MaintenanceRequest.countDocuments({ status: 'قيد الانتظار' });
    const inProgress = await MaintenanceRequest.countDocuments({ status: 'قيد المعالجة' });
    const completed = await MaintenanceRequest.countDocuments({ status: 'مكتملة' });
    
    const byCategory = await MaintenanceRequest.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    
    const byPriority = await MaintenanceRequest.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        total,
        pending,
        inProgress,
        completed,
        byCategory,
        byPriority
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
