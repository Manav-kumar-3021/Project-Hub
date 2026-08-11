import mongoose from 'mongoose';

const collaborationRequestSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
    index: true,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['INVITE', 'REQUEST'], // INVITE (owner -> user), REQUEST (user -> owner)
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Declined'],
    default: 'Pending',
    index: true,
  },
}, {
  timestamps: true,
});

collaborationRequestSchema.index({ project: 1, sender: 1, receiver: 1, type: 1 }, { unique: true });

const CollaborationRequest = mongoose.model('CollaborationRequest', collaborationRequestSchema);
export default CollaborationRequest;
