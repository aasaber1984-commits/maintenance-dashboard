const mongoose = require('mongoose');

const maintenanceRequestSchema = new mongoose.Schema({
  requestNumber: {
    type: String,
    unique: true,
    required: true
  },
  title: {
    type: String,
    required: [true, 'يرجى إدخال عنوان الطلب'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'يرجى إدخال وصف الطلب']
  },
  category: {
    type: String,
    enum: ['كهربائي', 'ميكانيكي', 'سباكة', 'تنظيف', 'أخرى'],
    required: true
  },
  priority: {
    type: String,
    enum: ['منخفضة', 'متوسطة', 'عالية', 'حرجة'],
    default: 'متوسطة'
  },
  status: {
    type: String,
    enum: ['قيد الانتظار', 'قيد المعالجة', 'معلقة', 'مكتملة', 'ملغاة'],
    default: 'قيد الانتظار'
  },
  location: {
    type: String,
    required: true
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  estimatedCost: Number,
  actualCost: Number,
  estimatedDuration: String,
  actualDuration: String,
  attachments: [String],
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    text: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  completionNotes: String,
  completedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Auto-increment request number
maintenanceRequestSchema.pre('save', async function(next) {
  if (!this.isNew) return next();
  
  try {
    const count = await mongoose.model('MaintenanceRequest').countDocuments();
    this.requestNumber = `REQ-${String(count + 1).padStart(6, '0')}`;
    next();
  } catch (error) {
    next(error);
  }
});

module.exports = mongoose.model('MaintenanceRequest', maintenanceRequestSchema);
