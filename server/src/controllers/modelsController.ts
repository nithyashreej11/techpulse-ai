import { Request, Response } from 'express';
import { ModelRelease } from '../models/ModelRelease';

export const getModels = async (req: Request, res: Response): Promise<void> => {
  try {
    const { developer, license, search } = req.query;

    const filter: any = {};
    if (developer && developer !== 'All') {
      filter.developer = developer;
    }
    if (license && license !== 'All') {
      filter.license = new RegExp(license as string, 'i');
    }
    if (search) {
      filter.$text = { $search: search as string };
    }

    const models = await ModelRelease.find(filter).sort({ releaseDate: -1 });
    res.json({ success: true, models });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getModelById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const model = await ModelRelease.findById(id);
    if (!model) {
      res.status(404).json({ success: false, message: 'Model not found.' });
      return;
    }
    res.json({ success: true, model });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const compareModels = async (req: Request, res: Response): Promise<void> => {
  try {
    const { ids } = req.query;
    if (!ids) {
      res.status(400).json({ success: false, message: 'Model IDs required for comparison.' });
      return;
    }

    const idList = (ids as string).split(',');
    const models = await ModelRelease.find({ _id: { $in: idList } });

    res.json({ success: true, models });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
