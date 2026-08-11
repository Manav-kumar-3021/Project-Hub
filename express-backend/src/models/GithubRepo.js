import mongoose from 'mongoose';

const githubRepoSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
    unique: true,
    index: true,
  },
  repoName: {
    type: String,
    required: true,
  },
  stars: {
    type: Number,
    default: 0,
  },
  forks: {
    type: Number,
    default: 0,
  },
  openIssues: {
    type: Number,
    default: 0,
  },
  recentCommits: {
    type: Array,
    default: [],
  },
  recentPRs: {
    type: Array,
    default: [],
  },
  lastSyncedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

const GithubRepo = mongoose.model('GithubRepo', githubRepoSchema);
export default GithubRepo;
