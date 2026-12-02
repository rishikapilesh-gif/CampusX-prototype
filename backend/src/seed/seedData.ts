import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { OrganizerProfile } from '../models/OrganizerProfile.js';
import { Opportunity } from '../models/Opportunity.js';
import { Registration } from '../models/Registration.js';
import { Connection } from '../models/Connection.js';
import { Project } from '../models/Project.js';
import { ProjectApplication } from '../models/ProjectApplication.js';
import { Notification } from '../models/Notification.js';
import { Achievement } from '../models/Achievement.js';

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  d.setHours(9, 0, 0, 0);
  return d;
}

export async function ensureAdminAccount(): Promise<void> {
  const existingAdmin = await User.findOne({ email: env.adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.adminPassword, 10);
    await User.create({
      email: env.adminEmail,
      passwordHash,
      role: 'admin',
      name: env.adminName,
      isDemo: false,
    });
  }
}

export async function seedDatabase(forceReset = false): Promise<void> {
  if (forceReset) {
    await Promise.all([
      User.deleteMany({}),
      StudentProfile.deleteMany({}),
      OrganizerProfile.deleteMany({}),
      Opportunity.deleteMany({}),
      Registration.deleteMany({}),
      Connection.deleteMany({}),
      Project.deleteMany({}),
      ProjectApplication.deleteMany({}),
      Notification.deleteMany({}),
      Achievement.deleteMany({}),
    ]);
  }

  await ensureAdminAccount();

  const existingOpportunities = await Opportunity.countDocuments();
  if (existingOpportunities > 0 && !forceReset) {
    return;
  }

  const studentHash = await bcrypt.hash('demo1234', 10);
  const orgHash = await bcrypt.hash('organizer123', 10);

  // 1. Demo Student Account
  const demoStudent = await User.findOneAndUpdate(
    { email: 'aanya@campusx.demo' },
    {
      $setOnInsert: {
        email: 'aanya@campusx.demo',
        passwordHash: studentHash,
        role: 'student',
        name: 'Aanya Sharma (Demo)',
        isDemo: true,
      },
    },
    { upsert: true, new: true }
  );

  await StudentProfile.findOneAndUpdate(
    { userId: demoStudent._id },
    {
      $setOnInsert: {
        userId: demoStudent._id,
        fullName: 'Aanya Sharma (Demo)',
        collegeEmail: 'aanya@campusx.demo',
        college: 'Sri Eshwar College of Engineering',
        department: 'Computer Science and Engineering',
        academicYear: 'First Year',
        section: 'A',
        bio: 'Demo student account exploring AI, Design, Robotics, and Photography beyond classrooms.',
        skills: ['Python', 'C++', 'HTML/CSS', 'Figma', 'Public Speaking'],
        interests: [
          'AI and Machine Learning',
          'Design',
          'Photography',
          'Programming',
          'Robotics',
        ],
        careerGoal: 'Technology and Innovation',
        preferredCategories: ['Workshop', 'Hackathon', 'Competition', 'Club'],
        availableDays: ['Tue', 'Thu', 'Sat', 'Sun'],
        experienceLevel: 'Beginner',
        city: 'Coimbatore',
        avatarHue: 262,
        onboarded: true,
      },
    },
    { upsert: true, new: true }
  );

  // 2. Demo Organizer Account
  const demoOrg = await User.findOneAndUpdate(
    { email: 'organizer@campusx.demo' },
    {
      $setOnInsert: {
        email: 'organizer@campusx.demo',
        passwordHash: orgHash,
        role: 'organizer',
        name: 'Rohan Mehta (Demo)',
        isDemo: true,
      },
    },
    { upsert: true, new: true }
  );

  await OrganizerProfile.findOneAndUpdate(
    { userId: demoOrg._id },
    {
      $setOnInsert: {
        userId: demoOrg._id,
        organizationName: 'SECE Innovation & Robotics Guild (Demo)',
        contactName: 'Rohan Mehta (Demo)',
        departmentOrClub: 'Innovation Studio & Clubs',
        description: 'Demonstration organizer account hosting workshops, hackathons, and club nights.',
        verified: true,
        verifiedAt: new Date(),
        avatarHue: 200,
      },
    },
    { upsert: true, new: true }
  );

  // 3. Additional Sample Student Accounts (for real DB connections & collaboration testing)
  const samplePeers = [
    {
      email: 'arjun.demo@campusx.demo',
      name: 'Arjun Nair (Demo)',
      dept: 'Artificial Intelligence and Data Science',
      year: 'Second Year',
      skills: ['Python', 'Machine Learning', 'Data Analysis', 'React'],
      interests: ['AI and Machine Learning', 'Programming', 'Research', 'Web Development'],
      goal: 'Technology and Innovation',
      exp: 'Intermediate' as const,
      bio: 'Sample student profile building study tools and exploring ML competitions.',
      hue: 212,
    },
    {
      email: 'riya.demo@campusx.demo',
      name: 'Riya Menon (Demo)',
      dept: 'Computer and Communication Engineering',
      year: 'Second Year',
      skills: ['Figma', 'UI/UX Design', 'Photography', 'HTML/CSS'],
      interests: ['Design', 'Photography', 'Film and Media', 'Web Development'],
      goal: 'Creative Industries',
      exp: 'Intermediate' as const,
      bio: 'Sample student profile passionate about product design and campus visual storytelling.',
      hue: 300,
    },
    {
      email: 'kabir.demo@campusx.demo',
      name: 'Kabir Singh (Demo)',
      dept: 'Electronics and Communication Engineering',
      year: 'Third Year',
      skills: ['C++', 'Embedded Systems', 'Arduino / ROS', 'Teamwork'],
      interests: ['Robotics', 'Electronics', 'Sustainability', 'Programming'],
      goal: 'Technology and Innovation',
      exp: 'Intermediate' as const,
      bio: 'Sample student profile working on autonomous bots and low-cost IoT sensors.',
      hue: 150,
    },
    {
      email: 'sana.demo@campusx.demo',
      name: 'Sana Khan (Demo)',
      dept: 'Information Technology',
      year: 'Third Year',
      skills: ['Data Analysis', 'Python', 'Writing', 'Leadership'],
      interests: ['Sustainability', 'Social Impact', 'Research', 'AI and Machine Learning'],
      goal: 'Social Impact',
      exp: 'Intermediate' as const,
      bio: 'Sample student profile exploring open climate datasets and campus volunteering.',
      hue: 175,
    },
    {
      email: 'vikram.demo@campusx.demo',
      name: 'Vikram Rao (Demo)',
      dept: 'Business and Management',
      year: 'Fourth Year',
      skills: ['Public Speaking', 'Leadership', 'Financial Modeling', 'Writing'],
      interests: ['Entrepreneurship', 'Finance', 'Public Speaking', 'Social Impact'],
      goal: 'Entrepreneurship',
      exp: 'Advanced' as const,
      bio: 'Sample student profile mentoring first-year pitch teams at E-Cell.',
      hue: 28,
    },
  ];

  const peerUsers = [];
  for (const peer of samplePeers) {
    const u = await User.findOneAndUpdate(
      { email: peer.email },
      {
        $setOnInsert: {
          email: peer.email,
          passwordHash: studentHash,
          role: 'student',
          name: peer.name,
          isDemo: true,
        },
      },
      { upsert: true, new: true }
    );
    await StudentProfile.findOneAndUpdate(
      { userId: u._id },
      {
        $setOnInsert: {
          userId: u._id,
          fullName: peer.name,
          collegeEmail: peer.email,
          college: 'Sri Eshwar College of Engineering',
          department: peer.dept,
          academicYear: peer.year,
          bio: peer.bio,
          skills: peer.skills,
          interests: peer.interests,
          careerGoal: peer.goal,
          preferredCategories: ['Workshop', 'Competition', 'Project'],
          availableDays: ['Wed', 'Fri', 'Sat', 'Sun'],
          experienceLevel: peer.exp,
          city: 'Coimbatore',
          avatarHue: peer.hue,
          onboarded: true,
        },
      },
      { upsert: true, new: true }
    );
    peerUsers.push(u);
  }

  // 4. Seed 18 Sample Opportunities (all clearly marked isSample: true)
  const now = new Date();
  const oppSeeds = [
    {
      title: 'Intro to Machine Learning with Python (Sample)',
      description: 'Hands-on introductory session where students build and evaluate their first classification model on an open dataset.',
      category: 'Workshop',
      daysAhead: 3,
      deadlineOffset: 1,
      time: '10:00 AM',
      durationHours: 4,
      mode: 'On-Campus' as const,
      venue: 'Innovation Lab 204, CS Block',
      address: 'Sri Eshwar College of Engineering, Kinathukadavu, Coimbatore',
      city: 'Coimbatore',
      coordinates: { lat: 10.8279, lng: 77.0605 },
      requiredSkills: ['Python'],
      tags: ['AI and Machine Learning', 'Programming', 'Research'],
      relevantGoals: ['Technology and Innovation', 'Research and Academia'],
      experienceLevel: 'Beginner' as const,
      totalSeats: 45,
    },
    {
      title: 'Robotics Club Open Build Night (Sample)',
      description: 'Drop in to the Maker Lab, meet the robotics team, and prototype line-follower and obstacle-avoidance bots.',
      category: 'Club',
      daysAhead: 2,
      deadlineOffset: 1,
      time: '05:30 PM',
      durationHours: 3,
      mode: 'On-Campus' as const,
      venue: 'Maker Lab, Block D',
      address: 'Sri Eshwar College of Engineering, Kinathukadavu, Coimbatore',
      city: 'Coimbatore',
      coordinates: { lat: 10.8282, lng: 77.0609 },
      requiredSkills: ['C++', 'Arduino / ROS', 'Teamwork'],
      tags: ['Robotics', 'Electronics', 'Programming'],
      relevantGoals: ['Technology and Innovation'],
      experienceLevel: 'Beginner' as const,
      totalSeats: 30,
    },
    {
      title: 'UI/UX Design Sprint Challenge (Sample)',
      description: 'Four-hour sprint to redesign a student onboarding workflow. Practice wireframing, Figma components, and usability critique.',
      category: 'Competition',
      daysAhead: 6,
      deadlineOffset: 2,
      time: '02:00 PM',
      durationHours: 4,
      mode: 'On-Campus' as const,
      venue: 'Design Studio, Block C',
      address: 'Sri Eshwar College of Engineering, Kinathukadavu, Coimbatore',
      city: 'Coimbatore',
      coordinates: { lat: 10.8275, lng: 77.0601 },
      requiredSkills: ['Figma', 'UI/UX Design'],
      tags: ['Design', 'Web Development'],
      relevantGoals: ['Creative Industries', 'Technology and Innovation'],
      experienceLevel: 'Beginner' as const,
      totalSeats: 60,
    },
    {
      title: 'Innovate 48 Campus Hackathon (Sample)',
      description: 'Forty-eight hour build marathon solving campus sustainability, accessibility, and learning challenges with mentor check-ins.',
      category: 'Hackathon',
      daysAhead: 12,
      deadlineOffset: 4,
      time: '09:00 AM',
      durationHours: 48,
      mode: 'On-Campus' as const,
      venue: 'Sri Eshwar Innovation Studio',
      address: 'Sri Eshwar College of Engineering, Kinathukadavu, Coimbatore',
      city: 'Coimbatore',
      coordinates: { lat: 10.8280, lng: 77.0606 },
      requiredSkills: ['JavaScript', 'Python', 'Teamwork'],
      tags: ['Programming', 'AI and Machine Learning', 'Web Development', 'Entrepreneurship'],
      relevantGoals: ['Technology and Innovation', 'Entrepreneurship'],
      experienceLevel: 'Intermediate' as const,
      totalSeats: 120,
    },
    {
      title: 'Morning Campus Photo Walk & Editing Lab (Sample)',
      description: 'Golden-hour photography walk around campus followed by a practical composition and editing workflow session.',
      category: 'Workshop',
      daysAhead: 4,
      deadlineOffset: 1,
      time: '07:00 AM',
      durationHours: 3,
      mode: 'On-Campus' as const,
      venue: 'Main Lawn & Media Room',
      address: 'Sri Eshwar College of Engineering, Kinathukadavu, Coimbatore',
      city: 'Coimbatore',
      coordinates: { lat: 10.8276, lng: 77.0603 },
      requiredSkills: ['Photography'],
      tags: ['Photography', 'Film and Media', 'Design'],
      relevantGoals: ['Creative Industries'],
      experienceLevel: 'Beginner' as const,
      totalSeats: 25,
    },
    {
      title: 'Green Coimbatore Lake Clean-Up & Sapling Drive (Sample)',
      description: 'Community volunteering drive focused on native sapling planting and waste-segregation awareness near Ukkadam.',
      category: 'Volunteering',
      daysAhead: 5,
      deadlineOffset: 2,
      time: '07:30 AM',
      durationHours: 4,
      mode: 'Nearby' as const,
      venue: 'Ukkadam Periyakulam Eco Park',
      address: 'Ukkadam Lake Bund Road, Coimbatore, Tamil Nadu',
      city: 'Coimbatore',
      coordinates: { lat: 10.9905, lng: 76.9614 },
      requiredSkills: ['Teamwork'],
      tags: ['Sustainability', 'Social Impact'],
      relevantGoals: ['Social Impact'],
      experienceLevel: 'Beginner' as const,
      totalSeats: 80,
    },
    {
      title: 'Embedded IoT & Sensor Prototyping Bootcamp (Sample)',
      description: 'Build an environmental monitoring node using microcontrollers, temperature/air sensors, and serial telemetry.',
      category: 'Technical',
      daysAhead: 8,
      deadlineOffset: 2,
      time: '01:30 PM',
      durationHours: 4,
      mode: 'On-Campus' as const,
      venue: 'ECE Embedded Systems Lab',
      address: 'Sri Eshwar College of Engineering, Kinathukadavu, Coimbatore',
      city: 'Coimbatore',
      coordinates: { lat: 10.8284, lng: 77.0611 },
      requiredSkills: ['Embedded Systems', 'C++'],
      tags: ['Electronics', 'Robotics', 'Sustainability'],
      relevantGoals: ['Technology and Innovation'],
      experienceLevel: 'Intermediate' as const,
      totalSeats: 36,
    },
    {
      title: 'Startup Idea Pitch Fest — E-Cell (Sample)',
      description: 'Five-minute student startup pitches before alumni founders and faculty mentors. Focused on problem validation and feasibility.',
      category: 'Competition',
      daysAhead: 14,
      deadlineOffset: 4,
      time: '11:00 AM',
      durationHours: 5,
      mode: 'On-Campus' as const,
      venue: 'Main Auditorium',
      address: 'Sri Eshwar College of Engineering, Kinathukadavu, Coimbatore',
      city: 'Coimbatore',
      coordinates: { lat: 10.8278, lng: 77.0604 },
      requiredSkills: ['Public Speaking', 'Leadership'],
      tags: ['Entrepreneurship', 'Finance', 'Public Speaking'],
      relevantGoals: ['Entrepreneurship', 'Finance and Consulting'],
      experienceLevel: 'Beginner' as const,
      totalSeats: 70,
    },
    {
      title: 'Open Mic, Acoustic Jam & Spoken Word Night (Sample)',
      description: 'Evening cultural showcase featuring acoustic music, poetry, and student storytelling.',
      category: 'Cultural',
      daysAhead: 7,
      deadlineOffset: 1,
      time: '06:00 PM',
      durationHours: 3,
      mode: 'On-Campus' as const,
      venue: 'Open Air Amphitheatre',
      address: 'Sri Eshwar College of Engineering, Kinathukadavu, Coimbatore',
      city: 'Coimbatore',
      coordinates: { lat: 10.8274, lng: 77.0599 },
      requiredSkills: [],
      tags: ['Music', 'Public Speaking', 'Writing'],
      relevantGoals: ['Creative Industries'],
      experienceLevel: 'Beginner' as const,
      totalSeats: 150,
    },
    {
      title: 'Undergraduate Research Paper Reading & Writing Circle (Sample)',
      description: 'Learn how to read IEEE/ACM papers, structure literature reviews, and co-author your first student research draft.',
      category: 'Research',
      daysAhead: 10,
      deadlineOffset: 3,
      time: '04:00 PM',
      durationHours: 2,
      mode: 'Online' as const,
      venue: 'Remote (Google Meet)',
      address: 'Online Session',
      city: 'Coimbatore',
      requiredSkills: ['Writing', 'Data Analysis'],
      tags: ['Research', 'AI and Machine Learning', 'Writing'],
      relevantGoals: ['Research and Academia'],
      experienceLevel: 'Beginner' as const,
      totalSeats: 60,
    },
    {
      title: 'Community STEM & Coding Learning Circle (Sample)',
      description: 'Weekly mentoring session helping local high-school students explore basic logic games and block-to-Python coding.',
      category: 'Community',
      daysAhead: 9,
      deadlineOffset: 2,
      time: '03:00 PM',
      durationHours: 3,
      mode: 'Nearby' as const,
      venue: 'Kinathukadavu Community Learning Hall',
      address: 'Pollachi Main Road, Kinathukadavu, Coimbatore',
      city: 'Coimbatore',
      coordinates: { lat: 10.8165, lng: 77.0185 },
      requiredSkills: ['Python', 'Teamwork'],
      tags: ['Social Impact', 'Programming', 'Public Speaking'],
      relevantGoals: ['Social Impact'],
      experienceLevel: 'Beginner' as const,
      totalSeats: 25,
    },
    {
      title: 'Full-Stack Web Development Crash Course: React + TypeScript (Sample)',
      description: 'Build a responsive interactive web application from scratch with modern React components and state management.',
      category: 'Workshop',
      daysAhead: 11,
      deadlineOffset: 3,
      time: '10:00 AM',
      durationHours: 6,
      mode: 'On-Campus' as const,
      venue: 'IT Seminar Lab 3',
      address: 'Sri Eshwar College of Engineering, Kinathukadavu, Coimbatore',
      city: 'Coimbatore',
      coordinates: { lat: 10.8281, lng: 77.0607 },
      requiredSkills: ['HTML/CSS', 'JavaScript'],
      tags: ['Web Development', 'Programming', 'Design'],
      relevantGoals: ['Technology and Innovation'],
      experienceLevel: 'Beginner' as const,
      totalSeats: 65,
    },
    {
      title: 'Inter-Department Football & Fitness League Tryouts (Sample)',
      description: 'Open athletic trials and team-building warmups for students interested in intramural sports.',
      category: 'Club',
      daysAhead: 6,
      deadlineOffset: 1,
      time: '04:30 PM',
      durationHours: 2,
      mode: 'On-Campus' as const,
      venue: 'Campus Sports Ground',
      address: 'Sri Eshwar College of Engineering, Kinathukadavu, Coimbatore',
      city: 'Coimbatore',
      coordinates: { lat: 10.8290, lng: 77.0592 },
      requiredSkills: ['Teamwork'],
      tags: ['Sports'],
      relevantGoals: ['Social Impact'],
      experienceLevel: 'Beginner' as const,
      totalSeats: 50,
    },
    {
      title: 'Personal Finance & Equity Analytics Simulation (Sample)',
      description: 'Understand compounding, risk metrics, and company valuation through a guided paper-trading exercise.',
      category: 'Technical',
      daysAhead: 13,
      deadlineOffset: 3,
      time: '03:30 PM',
      durationHours: 2,
      mode: 'Online' as const,
      venue: 'Remote Webinar',
      address: 'Online Session',
      city: 'Coimbatore',
      requiredSkills: ['Financial Modeling', 'Data Analysis'],
      tags: ['Finance', 'Entrepreneurship'],
      relevantGoals: ['Finance and Consulting', 'Entrepreneurship'],
      experienceLevel: 'Beginner' as const,
      totalSeats: 100,
    },
    {
      title: 'Campus Short Film & Documentary Crew Call (Sample)',
      description: 'Join the student media collective as a camera assistant, editor, scriptwriter, or sound designer.',
      category: 'Project',
      daysAhead: 8,
      deadlineOffset: 2,
      time: '04:15 PM',
      durationHours: 3,
      mode: 'On-Campus' as const,
      venue: 'Media Studio, Block B',
      address: 'Sri Eshwar College of Engineering, Kinathukadavu, Coimbatore',
      city: 'Coimbatore',
      coordinates: { lat: 10.8273, lng: 77.0602 },
      requiredSkills: ['Video Editing', 'Photography', 'Writing'],
      tags: ['Film and Media', 'Photography', 'Writing'],
      relevantGoals: ['Creative Industries'],
      experienceLevel: 'Beginner' as const,
      totalSeats: 20,
    },
    {
      title: 'Public Speaking & Impromptu Debate Bootcamp (Sample)',
      description: 'Practice structuring a persuasive 3-minute talk and managing stage confidence with peer feedback.',
      category: 'Workshop',
      daysAhead: 5,
      deadlineOffset: 1,
      time: '05:00 PM',
      durationHours: 2,
      mode: 'On-Campus' as const,
      venue: 'Seminar Hall 1',
      address: 'Sri Eshwar College of Engineering, Kinathukadavu, Coimbatore',
      city: 'Coimbatore',
      coordinates: { lat: 10.8277, lng: 77.0608 },
      requiredSkills: ['Public Speaking'],
      tags: ['Public Speaking', 'Writing', 'Entrepreneurship'],
      relevantGoals: ['Entrepreneurship', 'Finance and Consulting', 'Social Impact'],
      experienceLevel: 'Beginner' as const,
      totalSeats: 45,
    },
    {
      title: 'Coimbatore Tech Park Open Maker Meetup (Sample)',
      description: 'Weekend student & maker meetup exploring hardware prototypes, cloud tools, and student product demos.',
      category: 'Community',
      daysAhead: 16,
      deadlineOffset: 4,
      time: '10:30 AM',
      durationHours: 4,
      mode: 'Nearby' as const,
      venue: 'TIDEL Park Coimbatore Seminar Suite',
      address: 'Peelamedu, Coimbatore, Tamil Nadu',
      city: 'Coimbatore',
      coordinates: { lat: 11.0235, lng: 77.0246 },
      requiredSkills: ['JavaScript', 'Python'],
      tags: ['Programming', 'Web Development', 'Entrepreneurship'],
      relevantGoals: ['Technology and Innovation', 'Entrepreneurship'],
      experienceLevel: 'Intermediate' as const,
      totalSeats: 50,
    },
    {
      title: 'Autonomous Rover Navigation Challenge (Sample)',
      description: 'Advanced robotics team challenge: program sensor fusion and autonomous path-planning for outdoor rover trials.',
      category: 'Competition',
      daysAhead: 21,
      deadlineOffset: 5,
      time: '09:30 AM',
      durationHours: 8,
      mode: 'On-Campus' as const,
      venue: 'Robotics Arena, Gate 2',
      address: 'Sri Eshwar College of Engineering, Kinathukadavu, Coimbatore',
      city: 'Coimbatore',
      coordinates: { lat: 10.8286, lng: 77.0595 },
      requiredSkills: ['C++', 'Python', 'Arduino / ROS'],
      tags: ['Robotics', 'AI and Machine Learning', 'Electronics'],
      relevantGoals: ['Technology and Innovation', 'Research and Academia'],
      experienceLevel: 'Advanced' as const,
      totalSeats: 24,
    },
  ];

  const createdOpps = await Opportunity.insertMany(
    oppSeeds.map((o) => {
      const eventDate = addDays(now, o.daysAhead);
      const deadline = addDays(now, Math.max(0, o.daysAhead - o.deadlineOffset));
      return {
        title: o.title,
        description: o.description,
        category: o.category,
        organizerId: demoOrg._id,
        organizerName: 'SECE Innovation & Robotics Guild (Demo)',
        organizerVerified: true,
        date: eventDate,
        time: o.time,
        durationHours: o.durationHours,
        registrationDeadline: deadline,
        mode: o.mode,
        venue: o.venue,
        address: o.address,
        city: o.city,
        coordinates: o.coordinates,
        requiredSkills: o.requiredSkills,
        tags: o.tags,
        relevantGoals: o.relevantGoals,
        experienceLevel: o.experienceLevel,
        totalSeats: o.totalSeats,
        registeredCount: 0,
        approvalStatus: 'approved',
        status: 'open',
        isSample: true,
      };
    })
  );

  // Sample registrations for Aanya & peers so organizer dashboard has genuine DB records
  const sampleRegs = [
    { opportunityId: createdOpps[1]._id, studentId: demoStudent._id, status: 'registered' as const },
    { opportunityId: createdOpps[4]._id, studentId: demoStudent._id, status: 'confirmed' as const },
    { opportunityId: createdOpps[0]._id, studentId: peerUsers[0]._id, status: 'attended' as const, attendedAt: now },
    { opportunityId: createdOpps[2]._id, studentId: peerUsers[1]._id, status: 'registered' as const },
    { opportunityId: createdOpps[1]._id, studentId: peerUsers[2]._id, status: 'attended' as const, attendedAt: now },
  ];
  await Registration.insertMany(sampleRegs);

  await Opportunity.updateOne({ _id: createdOpps[0]._id }, { $set: { registeredCount: 1 } });
  await Opportunity.updateOne({ _id: createdOpps[1]._id }, { $set: { registeredCount: 2 } });
  await Opportunity.updateOne({ _id: createdOpps[2]._id }, { $set: { registeredCount: 1 } });
  await Opportunity.updateOne({ _id: createdOpps[4]._id }, { $set: { registeredCount: 1 } });

  // Save 2 opportunities for demo student
  await StudentProfile.updateOne(
    { userId: demoStudent._id },
    { $set: { savedOpportunities: [createdOpps[0]._id, createdOpps[2]._id] } }
  );

  // Sample connections for demo student
  await Connection.insertMany([
    { requesterId: demoStudent._id, recipientId: peerUsers[0]._id, status: 'accepted' },
    { requesterId: peerUsers[1]._id, recipientId: demoStudent._id, status: 'pending' },
    { requesterId: peerUsers[2]._id, recipientId: demoStudent._id, status: 'pending' },
  ]);

  // Sample Collaboration Projects
  const proj1 = await Project.create({
    title: 'Campus Photo Archive (Sample Project)',
    problemStatement: 'Campus club events and student milestones stay scattered in temporary chats and are hard to revisit.',
    description: 'Building a searchable digital gallery documenting campus life, workshops, and stories.',
    category: 'Creative & Media',
    requiredSkills: ['Photography', 'HTML/CSS', 'React'],
    deadline: addDays(now, 45),
    roles: [
      { name: 'Campus Photographer', requiredCount: 2, filledCount: 0, skills: ['Photography'] },
      { name: 'Frontend Developer', requiredCount: 1, filledCount: 0, skills: ['HTML/CSS', 'React'] },
    ],
    requiredMembers: 4,
    members: [{ userId: demoStudent._id, role: 'Project Lead', joinedAt: now }],
    recruitmentStatus: 'Recruiting',
    ownerId: demoStudent._id,
    isSample: true,
  });

  await Project.insertMany([
    {
      title: 'SmartBin: IoT Waste Sorting Prototype (Sample Project)',
      problemStatement: 'Mixed waste in hostel corridors makes campus recycling difficult.',
      description: 'Sensor-assisted bin prototype that classifies dry vs wet waste and logs fill levels.',
      category: 'Robotics & IoT',
      requiredSkills: ['C++', 'Embedded Systems', 'Python'],
      deadline: addDays(now, 50),
      roles: [
        { name: 'Embedded Firmware Developer', requiredCount: 1, filledCount: 0, skills: ['C++', 'Embedded Systems'] },
        { name: 'Data Dashboard Builder', requiredCount: 1, filledCount: 0, skills: ['Python', 'Data Analysis'] },
      ],
      requiredMembers: 3,
      members: [{ userId: peerUsers[2]._id, role: 'Project Lead', joinedAt: now }],
      recruitmentStatus: 'Recruiting',
      ownerId: peerUsers[2]._id,
      isSample: true,
    },
    {
      title: 'StudyBuddy AI Practice Generator (Sample Project)',
      problemStatement: 'First-year students struggle to find targeted practice questions mapped to weak syllabus topics.',
      description: 'Lightweight web study companion for organizing revision flashcards and quizzes.',
      category: 'AI & Data',
      requiredSkills: ['Python', 'React', 'Figma'],
      deadline: addDays(now, 40),
      roles: [
        { name: 'ML / Python Contributor', requiredCount: 1, filledCount: 0, skills: ['Python', 'Machine Learning'] },
        { name: 'UI/UX Designer', requiredCount: 1, filledCount: 0, skills: ['Figma', 'UI/UX Design'] },
      ],
      requiredMembers: 3,
      members: [{ userId: peerUsers[0]._id, role: 'Project Lead', joinedAt: now }],
      recruitmentStatus: 'Recruiting',
      ownerId: peerUsers[0]._id,
      isSample: true,
    },
    {
      title: 'Accessible Campus Route Guide (Sample Project)',
      problemStatement: 'Step-free pathways and accessible facilities across campus blocks are not documented in one place.',
      description: 'Collaborative campus survey and web directory highlighting step-free entrances and ramps.',
      category: 'Social Impact',
      requiredSkills: ['HTML/CSS', 'Teamwork', 'Writing'],
      deadline: addDays(now, 55),
      roles: [
        { name: 'Web Developer', requiredCount: 1, filledCount: 0, skills: ['HTML/CSS', 'JavaScript'] },
        { name: 'Field Researcher', requiredCount: 2, filledCount: 0, skills: ['Writing', 'Teamwork'] },
      ],
      requiredMembers: 4,
      members: [{ userId: peerUsers[3]._id, role: 'Project Lead', joinedAt: now }],
      recruitmentStatus: 'Recruiting',
      ownerId: peerUsers[3]._id,
      isSample: true,
    },
  ]);

  await ProjectApplication.create({
    projectId: proj1._id,
    applicantId: peerUsers[1]._id,
    roleName: 'Campus Photographer',
    message: 'I love shooting campus candid moments and would like to help curate the archive.',
    status: 'Pending',
  });

  // Sample Portfolio Achievements for demo student (distinguishing self-reported vs organizer-verified)
  await Achievement.insertMany([
    {
      studentId: demoStudent._id,
      title: 'HTML & CSS Starter Bootcamp (Sample)',
      category: 'Workshop',
      date: addDays(now, -35),
      description: 'Built a responsive 3-section student portfolio layout during a weekend workshop.',
      skills: ['HTML/CSS'],
      hours: 4,
      verificationStatus: 'organizer-verified',
      verifiedByOrganizerName: 'SECE Innovation & Robotics Guild (Demo)',
      isSample: true,
    },
    {
      studentId: demoStudent._id,
      title: 'Python Problem-Solving Certificate (Sample)',
      category: 'Certificate',
      date: addDays(now, -60),
      description: 'Self-reported completion of an introductory Python programming track.',
      skills: ['Python'],
      hours: 0,
      verificationStatus: 'self-reported',
      isSample: true,
    },
    {
      studentId: demoStudent._id,
      title: 'Campus Orientation Volunteer (Sample)',
      category: 'Volunteering',
      date: addDays(now, -20),
      description: 'Assisted incoming students during orientation registration and campus tour.',
      skills: ['Public Speaking', 'Teamwork'],
      hours: 6,
      verificationStatus: 'self-reported',
      isSample: true,
    },
  ]);

  // Sample Notifications
  await Notification.insertMany([
    {
      userId: demoStudent._id,
      type: 'opportunity',
      title: 'New strong match: Robotics Club Open Build Night (Sample)',
      message: 'Matches your C++ skills and interest in Robotics.',
      link: `/app/opportunities/${createdOpps[1]._id.toString()}`,
      read: false,
    },
    {
      userId: demoStudent._id,
      type: 'connection',
      title: 'Riya Menon (Demo) wants to connect',
      message: 'You share interests in Design and Photography.',
      link: '/app/connections',
      read: false,
    },
    {
      userId: demoStudent._id,
      type: 'project',
      title: 'Riya Menon (Demo) applied to Campus Photo Archive',
      message: 'Applied for Campus Photographer role.',
      link: '/app/collaboration',
      read: false,
    },
  ]);
}
