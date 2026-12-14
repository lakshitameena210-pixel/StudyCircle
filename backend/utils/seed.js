import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { StudyGroup } from '../models/StudyGroup.js';
import { GroupMessage } from '../models/GroupMessage.js';
import { AcademicResource } from '../models/AcademicResource.js';
import { StudySession } from '../models/StudySession.js';
import { LearningGoal } from '../models/LearningGoal.js';
import { StudyActivityLog } from '../models/StudyActivityLog.js';

export async function seedDatabase({ closeOnDone = false } = {}) {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    StudyGroup.deleteMany({}),
    GroupMessage.deleteMany({}),
    AcademicResource.deleteMany({}),
    StudySession.deleteMany({}),
    LearningGoal.deleteMany({}),
    StudyActivityLog.deleteMany({}),
  ]);

  const aarav = await User.create({
    fullName: 'Aarav Mehta',
    email: 'aarav.mehta@campus.edu',
    password: 'password123',
    college: 'National Institute of Technology',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 5',
    bio: 'Preparing for Semester 5 core exams and technical interviews.',
  });

  const ananya = await User.create({
    fullName: 'Ananya Sharma',
    email: 'ananya.sharma@campus.edu',
    password: 'password123',
    college: 'National Institute of Technology',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 5',
    bio: 'DSA and Machine Learning study circle lead.',
  });

  const rohan = await User.create({
    fullName: 'Rohan Verma',
    email: 'rohan.verma@campus.edu',
    password: 'password123',
    college: 'PES University',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 4',
    bio: 'Focused on relational databases, SQL optimization, and backend systems.',
  });

  const meiling = await User.create({
    fullName: 'Mei-Ling Chen',
    email: 'meiling.chen@campus.edu',
    password: 'password123',
    college: 'Delhi Technological University',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 5',
    bio: 'Operating systems & systems programming enthusiast.',
  });

  const kabir = await User.create({
    fullName: 'Kabir Patel',
    email: 'kabir.patel@campus.edu',
    password: 'password123',
    college: 'Vellore Institute of Technology',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 5',
    bio: 'Computer networks and protocol tracing coordinator.',
  });

  const siddharth = await User.create({
    fullName: 'Siddharth Rao',
    email: 'siddharth.rao@campus.edu',
    password: 'password123',
    college: 'IIIT Hyderabad',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 6',
    bio: 'Full-stack React and Node.js builder.',
  });

  const dsaGroup = await StudyGroup.create({
    name: 'Data Structures & Algorithms — Placement & Exam Prep',
    subject: 'Data Structures & Algorithms',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 5',
    description:
      'Daily problem-solving circle covering dynamic programming, graph traversals, segment trees, and timed mock assessments before end-semester exams.',
    rules: [
      'Share your time and space complexity analysis before posting solutions.',
      'Keep discussions constructive and explain edge cases clearly.',
      'Attend at least two weekly problem review sessions.',
    ],
    creatorId: ananya._id,
    creatorName: ananya.fullName,
    privacy: 'Public',
    maxMembers: 25,
    nextSessionLabel: '2026-12-13 · 6:30 PM – 8:00 PM',
    members: [
      { user: ananya._id, name: ananya.fullName, course: ananya.course, semester: ananya.semester, college: ananya.college, role: 'Creator', avatarUrl: '' },
      { user: aarav._id, name: aarav.fullName, course: aarav.course, semester: aarav.semester, college: aarav.college, role: 'Member', avatarUrl: '' },
      { user: meiling._id, name: meiling.fullName, course: meiling.course, semester: meiling.semester, college: meiling.college, role: 'Member', avatarUrl: '' },
      { user: kabir._id, name: kabir.fullName, course: kabir.course, semester: kabir.semester, college: kabir.college, role: 'Member', avatarUrl: '' },
    ],
  });

  const dbmsGroup = await StudyGroup.create({
    name: 'Database Management Systems — SQL & Normalization Lab',
    subject: 'Database Management Systems',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 4',
    description:
      'Focused on ER modeling, BCNF normalization, indexing with B+ trees, ACID transaction isolation levels, and practical PostgreSQL query optimization.',
    rules: [
      'Include schema diagrams or sample tables when asking query questions.',
      'No spam or off-topic links in shared resource folders.',
    ],
    creatorId: rohan._id,
    creatorName: rohan.fullName,
    privacy: 'Public',
    maxMembers: 20,
    nextSessionLabel: 'Thu · 7:00 PM',
    members: [
      { user: rohan._id, name: rohan.fullName, course: rohan.course, semester: rohan.semester, college: rohan.college, role: 'Creator', avatarUrl: '' },
    ],
  });

  const osGroup = await StudyGroup.create({
    name: 'Operating Systems — Concurrency & Kernel Concepts',
    subject: 'Operating Systems',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 5',
    description:
      'Deep-dive group for CPU scheduling, deadlocks, semaphores, virtual memory paging, and POSIX threads lab assignments.',
    rules: [
      'Cite textbook chapters when clarifying definitions.',
      'Review peer lab notes before Friday mock quizzes.',
    ],
    creatorId: meiling._id,
    creatorName: meiling.fullName,
    privacy: 'Public',
    maxMembers: 22,
    nextSessionLabel: '2026-12-14 · 11:00 AM – 12:30 PM',
    members: [
      { user: meiling._id, name: meiling.fullName, course: meiling.course, semester: meiling.semester, college: meiling.college, role: 'Creator', avatarUrl: '' },
      { user: aarav._id, name: aarav.fullName, course: aarav.course, semester: aarav.semester, college: aarav.college, role: 'Member', avatarUrl: '' },
    ],
  });

  const webGroup = await StudyGroup.create({
    name: 'Web Development — Full-Stack Architecture Circle',
    subject: 'Web Development',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 6',
    description:
      'Peer code reviews and project sprints covering React state patterns, REST API design, JWT authentication, and responsive accessibility.',
    rules: ['Provide reproducible snippets for debugging help.'],
    creatorId: siddharth._id,
    creatorName: siddharth.fullName,
    privacy: 'Public',
    maxMembers: 30,
    nextSessionLabel: 'Sun · 5:00 PM',
    members: [
      { user: siddharth._id, name: siddharth.fullName, course: siddharth.course, semester: siddharth.semester, college: siddharth.college, role: 'Creator', avatarUrl: '' },
    ],
  });

  const mlGroup = await StudyGroup.create({
    name: 'Machine Learning — Math Foundations & Model Evaluation',
    subject: 'Machine Learning',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 7',
    description:
      'Reading papers and working through gradient descent, regularization, SVMs, neural architectures, and precision-recall evaluation metrics.',
    rules: ['Complete weekly derivation worksheets prior to group call.'],
    creatorId: ananya._id,
    creatorName: ananya.fullName,
    privacy: 'Private',
    maxMembers: 15,
    nextSessionLabel: 'Wed · 8:00 PM',
    members: [
      { user: ananya._id, name: ananya.fullName, course: ananya.course, semester: ananya.semester, college: ananya.college, role: 'Creator', avatarUrl: '' },
      { user: meiling._id, name: meiling.fullName, course: meiling.course, semester: meiling.semester, college: meiling.college, role: 'Member', avatarUrl: '' },
    ],
  });

  const cnGroup = await StudyGroup.create({
    name: 'Computer Networks — Protocol Tracing & Exam Revision',
    subject: 'Computer Networks',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 5',
    description:
      'Mastering TCP congestion control, subnetting calculations, DNS/HTTP packet analysis in Wireshark, and routing protocols (OSPF & BGP).',
    rules: ['Post step-by-step subnetting workings for peer verification.'],
    creatorId: kabir._id,
    creatorName: kabir.fullName,
    privacy: 'Public',
    maxMembers: 24,
    nextSessionLabel: '2026-12-15 · 6:00 PM – 7:15 PM',
    members: [
      { user: kabir._id, name: kabir.fullName, course: kabir.course, semester: kabir.semester, college: kabir.college, role: 'Creator', avatarUrl: '' },
      { user: aarav._id, name: aarav.fullName, course: aarav.course, semester: aarav.semester, college: aarav.college, role: 'Member', avatarUrl: '' },
    ],
  });

  await GroupMessage.insertMany([
    {
      groupId: dsaGroup._id,
      authorId: ananya._id,
      authorName: ananya.fullName,
      authorRole: 'Creator',
      content: 'Uploaded the Dynamic Programming transition patterns sheet for Unit 4.',
      tag: 'Notes',
      upvotedBy: [aarav._id, meiling._id],
    },
    {
      groupId: dsaGroup._id,
      authorId: meiling._id,
      authorName: meiling.fullName,
      authorRole: 'Member',
      content: 'When a graph has negative edge weights without cycles, should we prefer Bellman-Ford for exams?',
      tag: 'Question',
      upvotedBy: [ananya._id],
    },
    {
      groupId: osGroup._id,
      authorId: meiling._id,
      authorName: meiling.fullName,
      authorRole: 'Creator',
      content: 'Shared our annotated Producer-Consumer semaphore trace and Banker’s Algorithm worked examples.',
      tag: 'Exam Prep',
      upvotedBy: [aarav._id],
    },
  ]);

  const dpResource = await AcademicResource.create({
    title: 'Dynamic Programming Patterns & Complexity Cheat Sheet',
    subject: 'Data Structures & Algorithms',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 5',
    fileType: 'Notes',
    fileName: 'DP_Patterns_Cheat_Sheet.txt',
    fileSize: '420 KB',
    uploaderId: ananya._id,
    uploaderName: ananya.fullName,
    uploadDate: '2026-12-11',
    groupId: dsaGroup._id,
    groupName: dsaGroup.name,
    description: 'Structured summary of 1D/2D DP states, LIS, LCS, and Knapsack variants.',
    previewContent: '1. Define dp[i] clearly.\n2. Base cases.\n3. Iterate capacity backwards in 1D 0/1 Knapsack.',
    downloads: 64,
  });

  const osResource = await AcademicResource.create({
    title: 'OS Synchronization, Semaphores & Deadlock Avoidance Guide',
    subject: 'Operating Systems',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 5',
    fileType: 'PDF',
    fileName: 'OS_Synchronization_Deadlocks_Guide.txt',
    fileSize: '1.2 MB',
    uploaderId: meiling._id,
    uploaderName: meiling.fullName,
    uploadDate: '2026-12-10',
    groupId: osGroup._id,
    groupName: osGroup.name,
    description: 'Annotated lecture notes covering mutex locks, counting semaphores, and Banker’s Algorithm.',
    previewContent: 'Critical Section: Mutual Exclusion, Progress, Bounded Waiting.',
    downloads: 48,
  });

  await AcademicResource.create({
    title: 'DBMS Normalization (1NF to BCNF) & B+ Tree Indexing Slides',
    subject: 'Database Management Systems',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 4',
    fileType: 'Slides',
    fileName: 'DBMS_BCNF_Indexing_Slides.txt',
    fileSize: '2.4 MB',
    uploaderId: rohan._id,
    uploaderName: rohan.fullName,
    uploadDate: '2026-12-07',
    groupId: dbmsGroup._id,
    groupName: dbmsGroup.name,
    description: 'Visual slide deck walking through functional dependencies and B+ tree node splits.',
    previewContent: 'BCNF: For every non-trivial FD X -> A, X must be a superkey.',
    downloads: 71,
  });

  aarav.favouriteResourceIds = [dpResource._id, osResource._id];
  await aarav.save();

  await StudySession.insertMany([
    {
      groupId: dsaGroup._id,
      groupName: dsaGroup.name,
      subject: dsaGroup.subject,
      title: 'Dynamic Programming & Graph Shortest Paths Mock Review',
      date: '2026-12-13',
      time: '6:30 PM – 8:00 PM',
      durationMinutes: 90,
      hostId: ananya._id,
      hostName: ananya.fullName,
      mode: 'Online · Video Room',
      attendeeIds: [ananya._id, aarav._id, meiling._id],
    },
    {
      groupId: osGroup._id,
      groupName: osGroup.name,
      subject: osGroup.subject,
      title: 'Virtual Memory Page Replacement & Thrashing Walkthrough',
      date: '2026-12-14',
      time: '11:00 AM – 12:30 PM',
      durationMinutes: 90,
      hostId: meiling._id,
      hostName: meiling.fullName,
      mode: 'Campus Library',
      attendeeIds: [meiling._id, aarav._id],
    },
    {
      groupId: cnGroup._id,
      groupName: cnGroup.name,
      subject: cnGroup.subject,
      title: 'Timed CIDR Subnetting & BGP Routing Past Paper Sprint',
      date: '2026-12-15',
      time: '6:00 PM – 7:15 PM',
      durationMinutes: 75,
      hostId: kabir._id,
      hostName: kabir.fullName,
      mode: 'Online · Video Room',
      attendeeIds: [kabir._id],
    },
  ]);

  await LearningGoal.insertMany([
    {
      userId: aarav._id,
      title: 'Complete 20 Graph & Dynamic Programming problems',
      subject: 'Data Structures & Algorithms',
      targetHours: 10,
      completedHours: 8,
      completed: false,
      dueDate: '2026-12-18',
    },
    {
      userId: aarav._id,
      title: 'Revise Deadlock Prevention & Paging Numericals',
      subject: 'Operating Systems',
      targetHours: 6,
      completedHours: 6,
      completed: true,
      dueDate: '2026-12-12',
    },
  ]);

  const todayStr = new Date().toISOString().split('T')[0];
  await StudyActivityLog.insertMany([
    {
      userId: aarav._id,
      subject: 'Data Structures & Algorithms',
      groupName: dsaGroup.name,
      hours: 2.0,
      notes: 'Solved 4 DP on grids problems and reviewed memoization transitions.',
      date: todayStr,
    },
    {
      userId: aarav._id,
      subject: 'Operating Systems',
      groupName: osGroup.name,
      hours: 1.5,
      notes: 'Completed Banker’s algorithm safety sequence practice set.',
      date: todayStr,
    },
  ]);

  if (closeOnDone) {
    await mongoose.disconnect();
  }
}

// Run directly via `npm run seed`
const isDirectRun = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isDirectRun) {
  seedDatabase({ closeOnDone: true })
    .then(() => {
      console.log('StudyCircle MongoDB database seeded successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
