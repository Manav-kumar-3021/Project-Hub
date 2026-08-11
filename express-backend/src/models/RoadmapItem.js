import mongoose from 'mongoose';

const roadmapItemSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: [true, 'Roadmap task title is required'],
    trim: true,
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required'],
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required'],
  },
  status: {
    type: String,
    enum: ['Todo', 'InProgress', 'Completed'],
    default: 'Todo',
    index: true,
  },
}, {
  timestamps: true,
});

const RoadmapItem = mongoose.model('RoadmapItem', roadmapItemSchema);
export default RoadmapItem;
