import mongoose from 'mongoose';

const projectUpdateSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
    index: true,
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: [true, 'Update title is required'],
    trim: true,
    maxlength: [120, 'Title cannot exceed 120 characters'],
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
  },
  updateType: {
    type: String,
    enum: ['Milestone Complete', 'Code Commit', 'Architecture Shift', 'General Update', 'Blocker'],
    default: 'General Update',
  },
  mediaUrls: [{
    type: String,
  }],
}, {
  timestamps: true,
});

const ProjectUpdate = mongoose.model('ProjectUpdate', projectUpdateSchema);
export default ProjectUpdate;
