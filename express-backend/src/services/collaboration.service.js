import Project from '../models/Project.js';
import User from '../models/User.js';
import CollaborationRequest from '../models/CollaborationRequest.js';
import Notification from '../models/Notification.js';
import { ApplicationException } from '../middlewares/errorHandler.js';

class CollaborationService {
  async inviteCollaborator(slug, ownerId, targetUsername) {
    const project = await Project.findOne({ slug, isArchived: false });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    if (project.owner.toString() !== ownerId.toString()) {
      throw new ApplicationException('Forbidden: You do not own this project', 403);
    }

    const targetUser = await User.findOne({ username: targetUsername });
    if (!targetUser) {
      throw new ApplicationException('Target user not found', 404);
    }

    if (targetUser._id.toString() === ownerId.toString()) {
      throw new ApplicationException('You cannot invite yourself', 400);
    }

    // Check if already a collaborator
    if (project.collaborators.includes(targetUser._id)) {
      throw new ApplicationException('User is already a collaborator', 400);
    }

    // Upsert a pending invite
    const invite = await CollaborationRequest.findOneAndUpdate(
      { project: project._id, sender: ownerId, receiver: targetUser._id, type: 'INVITE' },
      { status: 'Pending' },
      { upsert: true, new: true }
    );

    // Notify target user
    await Notification.create({
      recipient: targetUser._id,
      sender: ownerId,
      type: 'COLLABORATION_INVITE',
      title: 'Project Collaboration Invitation',
      message: `You have been invited to collaborate on the project "${project.title}"`,
      link: `/dashboard?tab=collabs`,
    });

    return invite;
  }

  async requestToJoin(slug, senderId) {
    const project = await Project.findOne({ slug, isArchived: false });
    if (!project) {
      throw new ApplicationException('Project not found', 404);
    }

    if (project.owner.toString() === senderId.toString()) {
      throw new ApplicationException('You are the owner of this project', 400);
    }

    if (project.collaborators.includes(senderId)) {
      throw new ApplicationException('You are already a collaborator', 400);
    }

    const request = await CollaborationRequest.findOneAndUpdate(
      { project: project._id, sender: senderId, receiver: project.owner, type: 'REQUEST' },
      { status: 'Pending' },
      { upsert: true, new: true }
    );

    // Notify project owner
    await Notification.create({
      recipient: project.owner,
      sender: senderId,
      type: 'COLLABORATION_INVITE',
      title: 'New Collaboration Request',
      message: `A developer requested to join your project "${project.title}"`,
      link: `/dashboard?tab=collabs`,
    });

    return request;
  }

  async processRequest(slug, requestId, userId, action) {
    const request = await CollaborationRequest.findById(requestId).populate('project');
    if (!request) {
      throw new ApplicationException('Collaboration request not found', 404);
    }

    // Security check: only receiver can process
    if (request.receiver.toString() !== userId.toString()) {
      throw new ApplicationException('Forbidden: Action unauthorized', 403);
    }

    if (request.status !== 'Pending') {
      throw new ApplicationException('Request is already processed', 400);
    }

    if (action === 'Accepted') {
      request.status = 'Accepted';
      
      // Add collaborator to project
      const collaboratorId = request.type === 'INVITE' ? request.receiver : request.sender;
      await Project.findByIdAndUpdate(request.project._id, {
        $addToSet: { collaborators: collaboratorId }
      });

      // Notify sender
      await Notification.create({
        recipient: request.sender,
        sender: userId,
        type: 'COLLABORATION_INVITE',
        title: 'Collaboration Request Accepted',
        message: `Your collaboration request for "${request.project.title}" was accepted!`,
        link: `/projects/${slug}`,
      });
    } else {
      request.status = 'Declined';
    }

    await request.save();
    return request;
  }
}

export default new CollaborationService();
