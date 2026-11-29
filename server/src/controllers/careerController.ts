import { Request, Response } from 'express';
import { JobOpportunity } from '../models/JobOpportunity';

export const getJobOpportunities = async (req: Request, res: Response): Promise<void> => {
  try {
    const { roleCategory, location, experienceLevel, search } = req.query;

    const filter: any = { isActive: true };

    if (roleCategory && roleCategory !== 'All') {
      filter.roleCategory = roleCategory;
    }

    if (location && location !== 'All') {
      filter.location = new RegExp(location as string, 'i');
    }

    if (experienceLevel && experienceLevel !== 'All') {
      filter.experienceLevel = experienceLevel;
    }

    if (search) {
      filter.$text = { $search: search as string };
    }

    const jobs = await JobOpportunity.find(filter).sort({ postedDate: -1 });
    res.json({ success: true, jobs });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getJobById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const job = await JobOpportunity.findById(id);
    if (!job) {
      res.status(404).json({ success: false, message: 'Job opening not found.' });
      return;
    }
    res.json({ success: true, job });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
