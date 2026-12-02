import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { connectDB, disconnectDB } from '../config/db.js';
import { createApp } from '../app.js';
import { seedDatabase } from '../seed/seedData.js';
import { env } from '../config/env.js';

const app = createApp();

let studentToken = '';
let student2Token = '';
let organizerToken = '';
let adminToken = '';
let createdOppId = '';
let createdProjectId = '';
let createdAchId = '';

beforeAll(async () => {
  await connectDB();
  await seedDatabase(true);
});

afterAll(async () => {
  await disconnectDB();
});

describe('CampusX Full-Stack API Integration Tests', () => {
  it('returns healthy status from /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('connected');
  });

  it('registers a new student, prevents duplicate email, and completes onboarding', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Test Student One',
      email: 'teststudent1@sece.ac.in',
      password: 'Password123',
      role: 'student',
    });
    expect(regRes.status).toBe(201);
    expect(regRes.body.token).toBeTruthy();
    studentToken = regRes.body.token;

    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Test Student Duplicate',
      email: 'teststudent1@sece.ac.in',
      password: 'Password123',
      role: 'student',
    });
    expect(dupRes.status).toBe(409);

    const obRes = await request(app)
      .put('/api/students/onboarding')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        fullName: 'Test Student One',
        collegeEmail: 'teststudent1@sece.ac.in',
        college: 'Sri Eshwar College of Engineering',
        department: 'Computer Science and Engineering',
        academicYear: 'First Year',
        section: 'A',
        skills: ['Python', 'React'],
        interests: ['AI and Machine Learning', 'Web Development'],
        careerGoal: 'Technology and Innovation',
        preferredCategories: ['Workshop', 'Hackathon'],
        availableDays: ['Sat', 'Sun'],
        experienceLevel: 'Beginner',
        city: 'Coimbatore',
      });
    expect(obRes.status).toBe(200);
    expect(obRes.body.profile.onboarded).toBe(true);
    expect(obRes.body.profileCompletion).toBe(100);
  });

  it('enforces role-based authorization on organizer and admin routes', async () => {
    const unauth = await request(app).get('/api/students/dashboard');
    expect(unauth.status).toBe(401);

    const studentOnAdmin = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentOnAdmin.status).toBe(403);

    const studentOnOrg = await request(app)
      .get('/api/organizer/dashboard')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentOnOrg.status).toBe(403);
  });

  it('allows organizer to create opportunity (pending) and admin to approve it', async () => {
    const orgLogin = await request(app).post('/api/auth/login').send({
      email: 'organizer@campusx.demo',
      password: 'organizer123',
    });
    expect(orgLogin.status).toBe(200);
    organizerToken = orgLogin.body.token;

    const eventDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const deadlineDate = new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10);

    const createOpp = await request(app)
      .post('/api/organizer/opportunities')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        title: 'API Verified Robotics Workshop',
        description: 'Build and program an autonomous sensor bot in teams.',
        category: 'Workshop',
        experienceLevel: 'Beginner',
        date: eventDate,
        registrationDeadline: deadlineDate,
        time: '10:00 AM',
        durationHours: 4,
        mode: 'On-Campus',
        venue: 'Robotics Lab',
        address: 'Sri Eshwar College of Engineering, Coimbatore',
        city: 'Coimbatore',
        totalSeats: 20,
        requiredSkills: ['Python'],
        tags: ['AI and Machine Learning', 'Robotics'],
        relevantGoals: ['Technology and Innovation'],
      });
    expect(createOpp.status).toBe(201);
    expect(createOpp.body.opportunity.approvalStatus).toBe('pending');
    createdOppId = createOpp.body.opportunity._id;

    // Pending listing must NOT appear in student feed before admin approval
    const beforeApprove = await request(app)
      .get('/api/opportunities')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(beforeApprove.body.opportunities.some((o: { id: string }) => o.id === createdOppId)).toBe(
      false
    );

    // Admin logs in and approves
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: env.adminEmail,
      password: env.adminPassword,
    });
    expect(adminLogin.status).toBe(200);
    adminToken = adminLogin.body.token;

    const approveRes = await request(app)
      .patch(`/api/admin/opportunities/${createdOppId}/moderate`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ approvalStatus: 'approved' });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.opportunity.approvalStatus).toBe('approved');

    // Now visible to student with 6-factor score
    const afterApprove = await request(app)
      .get('/api/opportunities')
      .set('Authorization', `Bearer ${studentToken}`);
    const found = afterApprove.body.opportunities.find(
      (o: { id: string }) => o.id === createdOppId
    );
    expect(found).toBeTruthy();
    expect(found.recommendation.overallScore).toBeGreaterThan(0);
    expect(found.recommendation.factors).toHaveLength(6);
  });

  it('registers student for opportunity, prevents duplicates, and syncs attendance to portfolio', async () => {
    const reg = await request(app)
      .post(`/api/opportunities/${createdOppId}/register`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(reg.status).toBe(201);
    const regId = reg.body.registration._id;

    // Duplicate registration blocked
    const dup = await request(app)
      .post(`/api/opportunities/${createdOppId}/register`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(dup.status).toBe(409);

    // Organizer marks student attended
    const att = await request(app)
      .patch(`/api/organizer/registrations/${regId}`)
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ status: 'attended' });
    expect(att.status).toBe(200);

    // Portfolio now contains organizer-verified record
    const portfolio = await request(app)
      .get('/api/portfolio')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(portfolio.status).toBe(200);
    const verified = portfolio.body.achievements.find(
      (a: { title: string; verificationStatus: string }) =>
        a.title === 'API Verified Robotics Workshop' &&
        a.verificationStatus === 'organizer-verified'
    );
    expect(verified).toBeTruthy();

    // Student can add/edit/delete self-reported achievement
    const addAch = await request(app)
      .post('/api/portfolio')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Personal Python Project',
        category: 'Project',
        date: new Date().toISOString().slice(0, 10),
        description: 'Built a CLI study planner.',
        skills: ['Python'],
        hours: 5,
      });
    expect(addAch.status).toBe(201);
    createdAchId = addAch.body.achievement._id;

    const delAch = await request(app)
      .delete(`/api/portfolio/${createdAchId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(delAch.status).toBe(200);
  });

  it('supports talent quiz, connections, and collaboration hub project applications', async () => {
    // Talent quiz
    const talentRes = await request(app)
      .post('/api/talent/assessment')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answers: [1, 0, 1, 1, 2, 0, 2, 1] });
    expect(talentRes.status).toBe(200);
    expect(talentRes.body.assessment.categoryScores).toHaveLength(6);

    // Second student registers for connection + project application tests
    const s2 = await request(app).post('/api/auth/register').send({
      name: 'Test Student Two',
      email: 'teststudent2@sece.ac.in',
      password: 'Password123',
      role: 'student',
    });
    student2Token = s2.body.token;
    const s2Id = s2.body.user.id;

    await request(app)
      .put('/api/students/onboarding')
      .set('Authorization', `Bearer ${student2Token}`)
      .send({
        fullName: 'Test Student Two',
        collegeEmail: 'teststudent2@sece.ac.in',
        college: 'Sri Eshwar College of Engineering',
        department: 'Artificial Intelligence and Data Science',
        academicYear: 'Second Year',
        skills: ['Figma', 'UI/UX Design'],
        interests: ['Design', 'AI and Machine Learning'],
        careerGoal: 'Creative Industries',
        preferredCategories: ['Project'],
        availableDays: ['Sat'],
        experienceLevel: 'Intermediate',
        city: 'Coimbatore',
      });

    // Directory never exposes private collegeEmail
    const dir = await request(app)
      .get('/api/students/directory')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(dir.status).toBe(200);
    expect(dir.body.students[0].collegeEmail).toBeUndefined();

    // Send & accept connection request
    const connReq = await request(app)
      .post('/api/connections/request')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ recipientId: s2Id });
    expect(connReq.status).toBe(201);
    const connId = connReq.body.connection._id;

    const acceptConn = await request(app)
      .patch(`/api/connections/${connId}/accept`)
      .set('Authorization', `Bearer ${student2Token}`);
    expect(acceptConn.status).toBe(200);
    expect(acceptConn.body.connection.status).toBe('accepted');

    // Create project & apply
    const projRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Campus Study Matcher',
        problemStatement: 'Students need study partners by course topic.',
        description: 'Web app to match study groups.',
        category: 'Web & Mobile',
        requiredSkills: ['React', 'Figma'],
        deadline: new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10),
        roles: [{ name: 'UI Designer', requiredCount: 1, skills: ['Figma'] }],
      });
    expect(projRes.status).toBe(201);
    createdProjectId = projRes.body.project._id;

    const applyRes = await request(app)
      .post(`/api/projects/${createdProjectId}/apply`)
      .set('Authorization', `Bearer ${student2Token}`)
      .send({
        roleName: 'UI Designer',
        message: 'I have Figma design sprint experience.',
      });
    expect(applyRes.status).toBe(201);
    const appId = applyRes.body.application._id;

    const acceptApp = await request(app)
      .patch(`/api/projects/applications/${appId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ status: 'Accepted' });
    expect(acceptApp.status).toBe(200);
    expect(acceptApp.body.application.status).toBe('Accepted');
  });
});
