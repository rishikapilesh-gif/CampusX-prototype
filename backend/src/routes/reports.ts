import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { reportSchema } from '../validators/schemas.js';
import { Report } from '../models/Report.js';
import { Opportunity } from '../models/Opportunity.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';

const router = Router();
router.use(authenticate);

router.post('/', validateBody(reportSchema), async (req: AuthRequest, res: Response) => {
  try {
    const { targetType, targetId, reason, details } = req.body;
    let targetTitle = 'Reported item';

    if (targetType === 'opportunity') {
      const opp = await Opportunity.findById(targetId).select('title');
      if (!opp) {
        res.status(404).json({ error: 'Opportunity not found.' });
        return;
      }
      targetTitle = opp.title;
    } else if (targetType === 'project') {
      const proj = await Project.findById(targetId).select('title');
      if (!proj) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      targetTitle = proj.title;
    } else if (targetType === 'user') {
      const user = await User.findById(targetId).select('name');
      if (!user) {
        res.status(404).json({ error: 'User not found.' });
        return;
      }
      targetTitle = user.name;
    }

    const report = await Report.create({
      reporterId: req.user!.id,
      targetType,
      targetId,
      targetTitle,
      reason,
      details,
      status: 'pending',
    });

    res.status(201).json({ report });
  } catch (err) {
    console.error('[Create Report Error]', err);
    res.status(500).json({ error: 'Failed to submit report.' });
  }
});

export default router;
