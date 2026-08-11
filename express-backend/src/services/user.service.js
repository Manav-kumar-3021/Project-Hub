import User from '../models/User.js';
import Project from '../models/Project.js';
import { ApplicationException } from '../middlewares/errorHandler.js';

class UserService {
  async getProfileByUsername(username) {
    const user = await User.findOne({ username })
      .select('-password -__v')
      .lean();

    if (!user) {
      throw new ApplicationException('User not found', 404);
    }

    const projects = await Project.find({ owner: user._id, isArchived: false })
      .populate('owner', 'id username displayName avatar headline')
      .sort({ createdAt: -1 })
      .lean();

    return { user, projects };
  }

  async updateProfile(userId, updateData) {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApplicationException('User not found', 404);
    }

    // Allow updating specific safe fields
    const safeFields = ['headline', 'bio', 'skills', 'interests', 'avatar', 'banner'];
    safeFields.forEach((field) => {
      if (updateData[field] !== undefined) {
        user[field] = updateData[field];
      }
    });

    await user.save();
    
    // Return sanitized user object
    const userJson = user.toJSON();
    delete userJson.password;
    return userJson;
  }
}

export default new UserService();
