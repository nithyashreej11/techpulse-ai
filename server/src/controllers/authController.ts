import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { UserProgress } from '../models/UserProgress';
import { ENV } from '../config/env';
import { AuthRequest } from '../middleware/auth';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name, skills, targetRoles } = req.body;

    if (!email || !password || !name) {
      res.status(400).json({ success: false, message: 'Email, password, and name are required.' });
      return;
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(409).json({ success: false, message: 'User with this email already exists.' });
      return;
    }

    const userCount = await User.countDocuments();
    const role = userCount === 0 ? 'admin' : 'user';

    const user = await User.create({
      email,
      password,
      name,
      role,
      skills: skills || ['Python', 'Java', 'React', 'Node.js', 'MongoDB', 'Git/GitHub'],
      targetRoles: targetRoles || ['AI/ML Engineer', 'Software Engineer']
    });

    await UserProgress.create({
      userId: user._id,
      streakDays: 1,
      lastActiveDate: new Date().toISOString().split('T')[0]
    });

    const token = jwt.sign({ userId: user._id, email: user.email, role: user.role }, ENV.JWT_SECRET, {
      expiresIn: ENV.JWT_EXPIRES_IN as any
    });

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        skills: user.skills,
        targetRoles: user.targetRoles
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required.' });
      return;
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid email or password credentials.' });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid email or password credentials.' });
      return;
    }

    // Update login streak in UserProgress
    const today = new Date().toISOString().split('T')[0];
    const progress = await UserProgress.findOne({ userId: user._id });
    if (progress) {
      if (progress.lastActiveDate !== today) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        if (progress.lastActiveDate === yesterday) {
          progress.streakDays += 1;
        } else {
          progress.streakDays = 1;
        }
        progress.lastActiveDate = today;
        await progress.save();
      }
    }

    const token = jwt.sign({ userId: user._id, email: user.email, role: user.role }, ENV.JWT_SECRET, {
      expiresIn: ENV.JWT_EXPIRES_IN as any
    });

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        skills: user.skills,
        targetRoles: user.targetRoles
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user?.userId).select('-password');
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }
    res.json({ success: true, user });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, skills, targetRoles } = req.body;
    const user = await User.findById(req.user?.userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    if (name) user.name = name;
    if (skills) user.skills = skills;
    if (targetRoles) user.targetRoles = targetRoles;

    await user.save();
    res.json({ success: true, user: { id: user._id, email: user.email, name: user.name, role: user.role, skills: user.skills, targetRoles: user.targetRoles } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
