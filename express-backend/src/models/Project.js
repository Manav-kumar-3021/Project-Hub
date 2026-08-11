import mongoose from 'mongoose';

export const PROJECT_STATES = [
  'Idea',
  'Planning',
  'Research',
  'Design',
  'Building',
  'Testing',
  'Review',
  'Deployment',
  'Iteration',
  'Completed',
  'Blocked',
  'Experimental',
  'Archived',
];

const milestoneSubSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed', 'Blocked'],
    default: 'Pending',
  },
  dueDate: { type: Date },
  completedAt: { type: Date },
}, { timestamps: true });

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Project title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters'],
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    index: true,
  },
  summary: {
    type: String,
    required: [true, 'Summary is required'],
    maxlength: [300, 'Summary cannot exceed 300 characters'],
  },
  description: {
    type: String,
    default: '',
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Web Development',
      'Mobile Apps',
      'AI / Machine Learning',
      'Developer Tools',
      'DevOps / Cloud',
      'Blockchain',
      'Open Source',
      'Games',
      'Other',
    ],
  },
  state: {
    type: String,
    enum: PROJECT_STATES,
    default: 'Building',
    index: true,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  collaborators: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  tags: [{
    type: String,
    lowercase: true,
    trim: true,
  }],
  coverImage: {
    type: String,
    default: null,
  },
  githubUrl: {
    type: String,
    default: null,
  },
  demoUrl: {
    type: String,
    default: null,
  },
  milestones: [milestoneSubSchema],
  viewsCount: {
    type: Number,
    default: 0,
  },
  likesCount: {
    type: Number,
    default: 0,
  },
  isFlagged: {
    type: Boolean,
    default: false,
    index: true,
  },
  isArchived: {
    type: Boolean,
    default: false,
    index: true,
  },
}, {
  timestamps: true,
});

projectSchema.index({ title: 'text', summary: 'text', tags: 'text' });

const Project = mongoose.model('Project', projectSchema);
export default Project;
