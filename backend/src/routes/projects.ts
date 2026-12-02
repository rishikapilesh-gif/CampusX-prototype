import { Router, Response } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { projectApplicationSchema, projectSchema } from '../validators/schemas.js';
import { Project } from '../models/Project.js';
import { ProjectApplication } from '../models/ProjectApplication.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { createNotification } from '../services/notificationService.js';

const router = Router();
router.use(authenticate, authorize('student'));

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { q = '', skill = '', category = '' } = req.query as Record<string, string>;

    const filter: Record<string, unknown> = {};
    if (category) filter.category = category;
    if (skill) {
      filter.$or = [{ requiredSkills: skill }, { 'roles.skills': skill }];
    }

    const [projects, myApps, allStudentProfiles] = await Promise.all([
      Project.find(filter).sort({ createdAt: -1 }).lean(),
      ProjectApplication.find({ applicantId: userId })
        .populate('projectId', 'title category ownerId recruitmentStatus')
        .sort({ createdAt: -1 })
        .lean(),
      StudentProfile.find({})
        .select('userId fullName department academicYear avatarHue skills')
        .lean(),
    ]);

    const profileMap = new Map(allStudentProfiles.map((p) => [p.userId.toString(), p]));
    const myAppByProjectRole = new Map(
      myApps
        .filter((a) => a.projectId)
        .map((a) => [
          `${(a.projectId as { _id: { toString(): string } })._id.toString()}:${a.roleName}`,
          a.status,
        ])
    );

    const needle = q.trim().toLowerCase();
    const enrichedProjects = projects
      .filter((p) => {
        if (!needle) return true;
        const text = `${p.title} ${p.problemStatement} ${p.description} ${p.category} ${p.requiredSkills.join(
          ' '
        )}`.toLowerCase();
        return text.includes(needle);
      })
      .map((p) => {
        const ownerProf = profileMap.get(p.ownerId.toString());
        const members = p.members.map((m) => {
          const mp = profileMap.get(m.userId.toString());
          return {
            userId: m.userId.toString(),
            role: m.role,
            joinedAt: m.joinedAt,
            fullName: mp?.fullName || 'Student',
            department: mp?.department || '',
            avatarHue: mp?.avatarHue ?? 262,
          };
        });

        const roles = p.roles.map((r) => ({
          name: r.name,
          requiredCount: r.requiredCount,
          filledCount: r.filledCount,
          openSlots: Math.max(0, r.requiredCount - r.filledCount),
          skills: r.skills,
          myApplicationStatus: myAppByProjectRole.get(`${p._id.toString()}:${r.name}`) || null,
        }));

        return {
          ...p,
          id: p._id.toString(),
          ownerId: p.ownerId.toString(),
          ownerName: ownerProf?.fullName || 'Student',
          ownerDepartment: ownerProf?.department || '',
          members,
          roles,
          isOwner: p.ownerId.toString() === userId,
          isMember: p.members.some((m) => m.userId.toString() === userId),
        };
      });

    // Applications received on projects I own
    const myOwnedIds = projects
      .filter((p) => p.ownerId.toString() === userId)
      .map((p) => p._id);

    const incomingRaw = myOwnedIds.length
      ? await ProjectApplication.find({ projectId: { $in: myOwnedIds } })
          .populate('projectId', 'title')
          .sort({ createdAt: -1 })
          .lean()
      : [];

    const incomingApplications = incomingRaw.map((a) => {
      const ap = profileMap.get(a.applicantId.toString());
      const projDoc = a.projectId as unknown as { _id: { toString(): string }; title: string } | null;
      return {
        id: a._id.toString(),
        projectId: projDoc?._id?.toString(),
        projectTitle: projDoc?.title || 'Project',
        applicantId: a.applicantId.toString(),
        applicantName: ap?.fullName || 'Student',
        applicantDepartment: ap?.department || '',
        applicantYear: ap?.academicYear || '',
        applicantSkills: ap?.skills || [],
        applicantHue: ap?.avatarHue ?? 220,
        roleName: a.roleName,
        message: a.message,
        status: a.status,
        createdAt: a.createdAt,
      };
    });

    const myApplications = myApps.map((a) => ({
      id: a._id.toString(),
      projectId: (a.projectId as { _id: { toString(): string } })?._id?.toString(),
      projectTitle: (a.projectId as { title?: string })?.title || 'Deleted project',
      roleName: a.roleName,
      message: a.message,
      status: a.status,
      createdAt: a.createdAt,
    }));

    res.json({
      projects: enrichedProjects,
      incomingApplications,
      myApplications,
    });
  } catch (err) {
    console.error('[Get Projects Error]', err);
    res.status(500).json({ error: 'Failed to load collaboration projects.' });
  }
});

router.post('/', validateBody(projectSchema), async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const data = req.body;

    const roles = data.roles.map((r: { name: string; requiredCount: number; skills: string[] }) => ({
      name: r.name,
      requiredCount: r.requiredCount,
      filledCount: 0,
      skills: r.skills || [],
    }));
    const requiredMembers = roles.reduce(
      (sum: number, r: { requiredCount: number }) => sum + r.requiredCount,
      1
    );

    const project = await Project.create({
      title: data.title,
      problemStatement: data.problemStatement,
      description: data.description,
      category: data.category,
      requiredSkills: data.requiredSkills,
      deadline: new Date(data.deadline),
      roles,
      requiredMembers,
      members: [{ userId, role: 'Project Lead', joinedAt: new Date() }],
      recruitmentStatus: data.recruitmentStatus || 'Recruiting',
      ownerId: userId,
    });

    res.status(201).json({ project });
  } catch (err) {
    console.error('[Create Project Error]', err);
    res.status(500).json({ error: 'Failed to create project.' });
  }
});

router.put('/:id', validateBody(projectSchema), async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const project = await Project.findById(req.params.id);
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    if (project.ownerId.toString() !== userId) {
      res.status(403).json({ error: 'Only the project owner can edit this project.' });
      return;
    }

    const data = req.body;
    const existingFilled = new Map(project.roles.map((r) => [r.name, r.filledCount]));
    const updatedRoles = data.roles.map(
      (r: { name: string; requiredCount: number; skills: string[] }) => {
        const filled = existingFilled.get(r.name) || 0;
        return {
          name: r.name,
          requiredCount: Math.max(r.requiredCount, filled),
          filledCount: filled,
          skills: r.skills || [],
        };
      }
    );

    project.title = data.title;
    project.problemStatement = data.problemStatement;
    project.description = data.description;
    project.category = data.category;
    project.requiredSkills = data.requiredSkills;
    project.deadline = new Date(data.deadline);
    project.roles = updatedRoles;
    project.requiredMembers = updatedRoles.reduce(
      (sum: number, r: { requiredCount: number }) => sum + r.requiredCount,
      1
    );
    if (data.recruitmentStatus) project.recruitmentStatus = data.recruitmentStatus;

    await project.save();
    res.json({ project });
  } catch (err) {
    console.error('[Update Project Error]', err);
    res.status(500).json({ error: 'Failed to update project.' });
  }
});

router.patch('/:id/status', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const status = req.body?.recruitmentStatus;
    if (!['Recruiting', 'In progress', 'Completed'].includes(status)) {
      res.status(400).json({ error: 'Invalid recruitment status.' });
      return;
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    if (project.ownerId.toString() !== userId) {
      res.status(403).json({ error: 'Only the project owner can change status.' });
      return;
    }

    project.recruitmentStatus = status;
    await project.save();
    res.json({ project });
  } catch (err) {
    console.error('[Project Status Error]', err);
    res.status(500).json({ error: 'Failed to update project status.' });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const project = await Project.findById(req.params.id);
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    if (project.ownerId.toString() !== userId) {
      res.status(403).json({ error: 'Only the project owner can delete this project.' });
      return;
    }

    await ProjectApplication.deleteMany({ projectId: project._id });
    await project.deleteOne();
    res.json({ deleted: true });
  } catch (err) {
    console.error('[Delete Project Error]', err);
    res.status(500).json({ error: 'Failed to delete project.' });
  }
});

router.post(
  '/:id/apply',
  validateBody(projectApplicationSchema),
  async (req: AuthRequest, res: Response) => {
    try {
      const applicantId = req.user!.id;
      const { roleName, message } = req.body;

      const project = await Project.findById(req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }

      if (project.ownerId.toString() === applicantId) {
        res.status(400).json({ error: 'You cannot apply to your own project.' });
        return;
      }

      if (project.recruitmentStatus === 'Completed') {
        res.status(400).json({ error: 'This project has already been completed.' });
        return;
      }

      const targetRole = project.roles.find((r) => r.name === roleName);
      if (!targetRole) {
        res.status(400).json({ error: 'Selected role does not exist on this project.' });
        return;
      }

      if (targetRole.filledCount >= targetRole.requiredCount) {
        res.status(400).json({ error: 'All openings for this role are currently filled.' });
        return;
      }

      const existing = await ProjectApplication.findOne({
        projectId: project._id,
        applicantId,
        roleName,
      });

      if (existing) {
        res.status(409).json({ error: 'You have already applied for this role.' });
        return;
      }

      const application = await ProjectApplication.create({
        projectId: project._id,
        applicantId,
        roleName,
        message,
        status: 'Pending',
      });

      await createNotification({
        userId: project.ownerId,
        type: 'project',
        title: `New application for ${project.title}`,
        message: `${req.user!.name} applied for ${roleName}.`,
        link: '/app/collaboration',
      });

      res.status(201).json({ application });
    } catch (err) {
      console.error('[Apply Project Error]', err);
      res.status(500).json({ error: 'Failed to submit application.' });
    }
  }
);

router.patch('/applications/:appId', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const nextStatus = req.body?.status;
    if (!['Pending', 'Accepted', 'Rejected', 'Waitlisted'].includes(nextStatus)) {
      res.status(400).json({ error: 'Invalid application status.' });
      return;
    }

    const app = await ProjectApplication.findById(req.params.appId);
    if (!app) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }

    const project = await Project.findById(app.projectId);
    if (!project || project.ownerId.toString() !== userId) {
      res.status(403).json({ error: 'Only the project owner can review applications.' });
      return;
    }

    const prevStatus = app.status;
    const role = project.roles.find((r) => r.name === app.roleName);

    if (nextStatus === 'Accepted' && prevStatus !== 'Accepted') {
      if (role) {
        if (role.filledCount >= role.requiredCount) {
          res.status(400).json({ error: 'This role has no open slots left.' });
          return;
        }
        role.filledCount += 1;
      }
      const alreadyMember = project.members.some(
        (m) => m.userId.toString() === app.applicantId.toString()
      );
      if (!alreadyMember) {
        project.members.push({
          userId: app.applicantId,
          role: app.roleName,
          joinedAt: new Date(),
        });
      }
      await project.save();
    } else if (prevStatus === 'Accepted' && nextStatus !== 'Accepted') {
      if (role && role.filledCount > 0) {
        role.filledCount -= 1;
      }
      project.members = project.members.filter(
        (m) => m.userId.toString() !== app.applicantId.toString()
      );
      await project.save();
    }

    app.status = nextStatus;
    await app.save();

    await createNotification({
      userId: app.applicantId,
      type: 'project',
      title: `Application ${nextStatus}: ${project.title}`,
      message: `Your application for ${app.roleName} is now marked as ${nextStatus}.`,
      link: '/app/collaboration',
    });

    res.json({ application: app });
  } catch (err) {
    console.error('[Review Application Error]', err);
    res.status(500).json({ error: 'Failed to update application.' });
  }
});

router.delete('/applications/:appId', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const app = await ProjectApplication.findById(req.params.appId);
    if (!app) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    if (app.applicantId.toString() !== userId) {
      res.status(403).json({ error: 'You can only withdraw your own application.' });
      return;
    }
    if (app.status === 'Accepted') {
      res.status(400).json({ error: 'Cannot withdraw an accepted application.' });
      return;
    }

    await app.deleteOne();
    res.json({ withdrawn: true });
  } catch (err) {
    console.error('[Withdraw Application Error]', err);
    res.status(500).json({ error: 'Failed to withdraw application.' });
  }
});

router.delete('/:id/members/:memberUserId', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id, memberUserId } = req.params;
    const project = await Project.findById(id);
    if (!project || project.ownerId.toString() !== userId) {
      res.status(403).json({ error: 'Only the project owner can manage team members.' });
      return;
    }
    if (memberUserId === userId) {
      res.status(400).json({ error: 'Project owner cannot be removed from the team.' });
      return;
    }

    const member = project.members.find((m) => m.userId.toString() === memberUserId);
    if (!member) {
      res.status(404).json({ error: 'Team member not found.' });
      return;
    }

    const role = project.roles.find((r) => r.name === member.role);
    if (role && role.filledCount > 0) {
      role.filledCount -= 1;
    }
    project.members = project.members.filter((m) => m.userId.toString() !== memberUserId);
    await project.save();

    res.json({ removed: true });
  } catch (err) {
    console.error('[Remove Member Error]', err);
    res.status(500).json({ error: 'Failed to remove team member.' });
  }
});

export default router;
