import { Request, Response } from 'express';
import { Company } from '../models/Company';

export const getCompanies = async (req: Request, res: Response): Promise<void> => {
  try {
    const { search } = req.query;
    const filter: any = {};
    if (search) {
      filter.$text = { $search: search as string };
    }

    const companies = await Company.find(filter).sort({ name: 1 });
    res.json({ success: true, companies });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCompanyBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;
    const company = await Company.findOne({ slug });
    if (!company) {
      res.status(404).json({ success: false, message: 'Company profile not found.' });
      return;
    }
    res.json({ success: true, company });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
