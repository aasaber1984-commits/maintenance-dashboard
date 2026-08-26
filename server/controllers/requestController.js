const MaintenanceRequest = require('../models/MaintenanceRequest');
const Notification = require('../models/Notification');

// Get all requests
exports.getAllRequests = async (req, res) => {
  try {
    const { status, priority, assignedTo, page = 1, limit = 10 } = req.query;
    
    let filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;
    
    const requests = await MaintenanceRequest.find(filter)
      .populate('reportedBy', 'name email')
      .populate('assignedTo', 'name email')
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });
    
    const total = await MaintenanceRequest.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      data: requests,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        current: page
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single request
exports.getRequest = async (req, res) => {
  try {
    const request = await MaintenanceRequest.findById(req.params.id)
      .populate('reportedBy')
      .populate('assignedTo')
      .populate('comments.user', 'name email');
    
    if (!request) {
      return res.status(404).json({ success: false, message: 'الطلب غير موجود' });
    }
    
    res.status(200).json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create request
exports.createRequest = async (req, res) => {
  try {
    const { title, description, category, priority, location } = req.body;
    
    const request = await MaintenanceRequest.create({
      title,
      description,
      category,
      priority,
      location,
      reportedBy: req.user._id
    });
    
    await request.populate('reportedBy', 'name email');
    
    // Create notification for admins
    await Notification.create({
      user: req.user._id,
      type: 'success',
      title: 'تم إنشاء طلب جديد',
      message: `تم إنشاء طلب الصيانة: ${request.requestNumber}`,
      relatedRequest: request._id
    });
    
    res.status(201).json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update request
exports.updateRequest = async (req, res) => {
  try {
    const { status, assignedTo, estimatedCost, actualCost } = req.body;
    
    const request = await MaintenanceRequest.findByIdAndUpdate(
      req.params.id,
      { status, assignedTo, estimatedCost, actualCost, updatedAt: Date.now() },
      { new: true }
    ).populate('reportedBy').populate('assignedTo');
    
    if (!request) {
      return res.status(404).json({ success: false, message: 'الطلب غير موجود' });
    }
    
    // Create notification
    await Notification.create({
      user: request.assignedTo || request.reportedBy,
      type: 'info',
      title: 'تم تحديث طلب الصيانة',
      message: `تم تحديث حالة الطلب إلى: ${status}`,
      relatedRequest: request._id
    });
    
    res.status(200).json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete request
exports.deleteRequest = async (req, res) => {
  try {
    const request = await MaintenanceRequest.findByIdAndDelete(req.params.id);
    
    if (!request) {
      return res.status(404).json({ success: false, message: 'الطلب غير موجود' });
    }
    
    res.status(200).json({ success: true, message: 'تم حذف الطلب بنجاح' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Add comment
exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    
    const request = await MaintenanceRequest.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { user: req.user._id, text } } },
      { new: true }
    ).populate('comments.user', 'name email');
    
    if (!request) {
      return res.status(404).json({ success: false, message: 'الطلب غير موجود' });
    }
    
    res.status(200).json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
