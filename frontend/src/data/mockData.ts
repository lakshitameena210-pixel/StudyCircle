import {
  AcademicResource,
  GroupMessage,
  LearningGoal,
  StudentProfile,
  StudyActivityLog,
  StudyGroup,
  StudySession,
  WeeklyActivityDay,
} from '../types/studyCircle';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_study_circle_1797092589835.jpg';

export const AVATAR_PATHS = {
  ananya: '/src/assets/images/avatar_student_one_1797092589009.jpg',
  rohan: '/src/assets/images/avatar_student_two_1797092590354.jpg',
  meiling: '/src/assets/images/avatar_student_three_1797092589894.jpg',
};

export const DEMO_STUDENT: StudentProfile = {
  id: 'stu-demo-1',
  fullName: 'Aarav Mehta',
  email: 'aarav.mehta@campus.edu',
  college: 'National Institute of Technology',
  course: 'B.Tech Computer Science (CSE)',
  semester: 'Semester 5',
  avatarUrl: AVATAR_PATHS.rohan,
  bio: 'Preparing for Semester 5 core exams and technical interviews. Focused on algorithms, operating systems, and distributed architectures.',
  joinedAt: '2026-08-18T09:00:00Z',
};

export const SUBJECT_OPTIONS = [
  'Data Structures & Algorithms',
  'Database Management Systems',
  'Operating Systems',
  'Web Development',
  'Machine Learning',
  'Computer Networks',
  'Linear Algebra & Probability',
  'System Design',
];

export const COURSE_OPTIONS = [
  'B.Tech Computer Science (CSE)',
  'B.Tech Information Technology (IT)',
  'B.Sc Data Science',
  'MCA',
];

export const SEMESTER_OPTIONS = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8',
];

export const INITIAL_GROUPS: StudyGroup[] = [
  {
    id: 'grp-dsa-5',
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
    creatorId: 'stu-ananya',
    creatorName: 'Ananya Sharma',
    privacy: 'Public',
    maxMembers: 25,
    createdAt: '2026-11-18T10:30:00Z',
    nextSessionLabel: 'Tomorrow · 6:30 PM',
    members: [
      {
        id: 'stu-ananya',
        name: 'Ananya Sharma',
        course: 'B.Tech Computer Science (CSE)',
        semester: 'Semester 5',
        college: 'National Institute of Technology',
        role: 'Creator',
        avatarUrl: AVATAR_PATHS.ananya,
      },
      {
        id: 'stu-demo-1',
        name: 'Aarav Mehta',
        course: 'B.Tech Computer Science (CSE)',
        semester: 'Semester 5',
        college: 'National Institute of Technology',
        role: 'Member',
        avatarUrl: AVATAR_PATHS.rohan,
      },
      {
        id: 'stu-meiling',
        name: 'Mei-Ling Chen',
        course: 'B.Tech Computer Science (CSE)',
        semester: 'Semester 5',
        college: 'Delhi Technological University',
        role: 'Member',
        avatarUrl: AVATAR_PATHS.meiling,
      },
      {
        id: 'stu-kabir',
        name: 'Kabir Patel',
        course: 'B.Tech Information Technology (IT)',
        semester: 'Semester 5',
        college: 'Vellore Institute of Technology',
        role: 'Member',
        avatarUrl: '',
      },
    ],
  },
  {
    id: 'grp-dbms-4',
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
    creatorId: 'stu-rohan',
    creatorName: 'Rohan Verma',
    privacy: 'Public',
    maxMembers: 20,
    createdAt: '2026-11-24T14:15:00Z',
    nextSessionLabel: 'Thu · 7:00 PM',
    members: [
      {
        id: 'stu-rohan',
        name: 'Rohan Verma',
        course: 'B.Tech Computer Science (CSE)',
        semester: 'Semester 4',
        college: 'PES University',
        role: 'Creator',
        avatarUrl: AVATAR_PATHS.rohan,
      },
      {
        id: 'stu-priya',
        name: 'Priya Nair',
        course: 'B.Tech Computer Science (CSE)',
        semester: 'Semester 4',
        college: 'Cochin University',
        role: 'Member',
        avatarUrl: AVATAR_PATHS.ananya,
      },
      {
        id: 'stu-dev',
        name: 'Devansh Kulkarni',
        course: 'B.Tech Information Technology (IT)',
        semester: 'Semester 4',
        college: 'COEP Technological University',
        role: 'Member',
        avatarUrl: '',
      },
    ],
  },
  {
    id: 'grp-os-5',
    name: 'Operating Systems — Concurrency & Kernel Concepts',
    subject: 'Operating Systems',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 5',
    description:
      'Deep-dive group for CPU scheduling, deadlocks, semaphores, virtual memory paging, and POSIX threads lab assignments.',
    rules: [
      'Cite textbook chapters (Silberschatz / Arpaci-Dusseau) when clarifying definitions.',
      'Review peer lab notes before Friday mock quizzes.',
    ],
    creatorId: 'stu-meiling',
    creatorName: 'Mei-Ling Chen',
    privacy: 'Public',
    maxMembers: 22,
    createdAt: '2026-12-01T08:00:00Z',
    nextSessionLabel: 'Sat · 11:00 AM',
    members: [
      {
        id: 'stu-meiling',
        name: 'Mei-Ling Chen',
        course: 'B.Tech Computer Science (CSE)',
        semester: 'Semester 5',
        college: 'Delhi Technological University',
        role: 'Creator',
        avatarUrl: AVATAR_PATHS.meiling,
      },
      {
        id: 'stu-demo-1',
        name: 'Aarav Mehta',
        course: 'B.Tech Computer Science (CSE)',
        semester: 'Semester 5',
        college: 'National Institute of Technology',
        role: 'Member',
        avatarUrl: AVATAR_PATHS.rohan,
      },
      {
        id: 'stu-sara',
        name: 'Sara Thomas',
        course: 'B.Tech Computer Science (CSE)',
        semester: 'Semester 5',
        college: 'Manipal Institute of Technology',
        role: 'Member',
        avatarUrl: AVATAR_PATHS.ananya,
      },
    ],
  },
  {
    id: 'grp-web-6',
    name: 'Web Development — Full-Stack Architecture Circle',
    subject: 'Web Development',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 6',
    description:
      'Peer code reviews and project sprints covering React state patterns, REST API design, JWT authentication, and responsive accessibility.',
    rules: [
      'Provide reproducible snippets or repository links for debugging help.',
      'Give actionable, respectful feedback during project reviews.',
    ],
    creatorId: 'stu-siddharth',
    creatorName: 'Siddharth Rao',
    privacy: 'Public',
    maxMembers: 30,
    createdAt: '2026-12-04T16:45:00Z',
    nextSessionLabel: 'Sun · 5:00 PM',
    members: [
      {
        id: 'stu-siddharth',
        name: 'Siddharth Rao',
        course: 'B.Tech Computer Science (CSE)',
        semester: 'Semester 6',
        college: 'IIIT Hyderabad',
        role: 'Creator',
        avatarUrl: AVATAR_PATHS.rohan,
      },
      {
        id: 'stu-ishita',
        name: 'Ishita Bose',
        course: 'B.Tech Computer Science (CSE)',
        semester: 'Semester 6',
        college: 'Jadavpur University',
        role: 'Member',
        avatarUrl: AVATAR_PATHS.ananya,
      },
      {
        id: 'stu-arjun',
        name: 'Arjun Menon',
        course: 'MCA',
        semester: 'Semester 4',
        college: 'NIT Trichy',
        role: 'Member',
        avatarUrl: '',
      },
    ],
  },
  {
    id: 'grp-ml-7',
    name: 'Machine Learning — Math Foundations & Model Evaluation',
    subject: 'Machine Learning',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 7',
    description:
      'Reading papers and working through gradient descent, regularization, SVMs, neural architectures, and precision-recall evaluation metrics.',
    rules: [
      'Complete weekly derivation worksheets prior to group call.',
      'Share clean Jupyter notebooks with documented datasets.',
    ],
    creatorId: 'stu-ananya',
    creatorName: 'Ananya Sharma',
    privacy: 'Private',
    maxMembers: 15,
    createdAt: '2026-12-06T12:20:00Z',
    nextSessionLabel: 'Wed · 8:00 PM',
    members: [
      {
        id: 'stu-ananya',
        name: 'Ananya Sharma',
        course: 'B.Tech Computer Science (CSE)',
        semester: 'Semester 7',
        college: 'National Institute of Technology',
        role: 'Creator',
        avatarUrl: AVATAR_PATHS.ananya,
      },
      {
        id: 'stu-meiling',
        name: 'Mei-Ling Chen',
        course: 'B.Sc Data Science',
        semester: 'Semester 6',
        college: 'Delhi Technological University',
        role: 'Member',
        avatarUrl: AVATAR_PATHS.meiling,
      },
    ],
  },
  {
    id: 'grp-cn-5',
    name: 'Computer Networks — Protocol Tracing & Exam Revision',
    subject: 'Computer Networks',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 5',
    description:
      'Mastering TCP congestion control, subnetting calculations, DNS/HTTP packet analysis in Wireshark, and routing protocols (OSPF & BGP).',
    rules: [
      'Post step-by-step subnetting workings for peer verification.',
      'Keep shared mock papers organized by unit.',
    ],
    creatorId: 'stu-kabir',
    creatorName: 'Kabir Patel',
    privacy: 'Public',
    maxMembers: 24,
    createdAt: '2026-12-08T09:10:00Z',
    nextSessionLabel: 'Fri · 6:00 PM',
    members: [
      {
        id: 'stu-kabir',
        name: 'Kabir Patel',
        course: 'B.Tech Computer Science (CSE)',
        semester: 'Semester 5',
        college: 'Vellore Institute of Technology',
        role: 'Creator',
        avatarUrl: AVATAR_PATHS.rohan,
      },
      {
        id: 'stu-demo-1',
        name: 'Aarav Mehta',
        course: 'B.Tech Computer Science (CSE)',
        semester: 'Semester 5',
        college: 'National Institute of Technology',
        role: 'Member',
        avatarUrl: AVATAR_PATHS.rohan,
      },
      {
        id: 'stu-neha',
        name: 'Neha Gupta',
        course: 'B.Tech Information Technology (IT)',
        semester: 'Semester 5',
        college: 'NSUT Delhi',
        role: 'Member',
        avatarUrl: AVATAR_PATHS.meiling,
      },
    ],
  },
  {
    id: 'grp-math-3',
    name: 'Linear Algebra & Probability — Problem Solving Hub',
    subject: 'Linear Algebra & Probability',
    course: 'B.Tech Information Technology (IT)',
    semester: 'Semester 3',
    description:
      'Weekly guided proofs and numerical practice on eigenvalues, SVD decompositions, Bayes theorem, and continuous probability distributions.',
    rules: [
      'Show intermediate matrix steps when sharing solutions.',
      'Help peers stuck on textbook exercises.',
    ],
    creatorId: 'stu-neha',
    creatorName: 'Neha Gupta',
    privacy: 'Public',
    maxMembers: 20,
    createdAt: '2026-11-12T15:00:00Z',
    nextSessionLabel: 'Mon · 7:30 PM',
    members: [
      {
        id: 'stu-neha',
        name: 'Neha Gupta',
        course: 'B.Tech Information Technology (IT)',
        semester: 'Semester 3',
        college: 'NSUT Delhi',
        role: 'Creator',
        avatarUrl: AVATAR_PATHS.meiling,
      },
      {
        id: 'stu-arjun',
        name: 'Arjun Menon',
        course: 'B.Sc Data Science',
        semester: 'Semester 3',
        college: 'NIT Trichy',
        role: 'Member',
        avatarUrl: '',
      },
    ],
  },
];

export const INITIAL_MESSAGES: Record<string, GroupMessage[]> = {
  'grp-dsa-5': [
    {
      id: 'msg-1',
      groupId: 'grp-dsa-5',
      authorId: 'stu-ananya',
      authorName: 'Ananya Sharma',
      authorAvatar: AVATAR_PATHS.ananya,
      authorRole: 'Creator',
      content:
        'Uploaded the Dynamic Programming transition patterns sheet for Unit 4. Focus on knapsack space optimization and bitmask DP before tomorrow’s session.',
      tag: 'Notes',
      createdAt: '2026-12-11T16:20:00Z',
      upvotes: 9,
    },
    {
      id: 'msg-2',
      groupId: 'grp-dsa-5',
      authorId: 'stu-meiling',
      authorName: 'Mei-Ling Chen',
      authorAvatar: AVATAR_PATHS.meiling,
      authorRole: 'Member',
      content:
        'Quick question on Dijkstra vs Bellman-Ford: when a graph has negative edge weights but no negative cycles, is SPFA reliable enough for exams, or should we always write standard Bellman-Ford?',
      tag: 'Question',
      createdAt: '2026-12-11T18:05:00Z',
      upvotes: 5,
    },
    {
      id: 'msg-3',
      groupId: 'grp-dsa-5',
      authorId: 'stu-demo-1',
      authorName: 'Aarav Mehta',
      authorAvatar: AVATAR_PATHS.rohan,
      authorRole: 'Member',
      content:
        'Standard Bellman-Ford is safer for university exams because worst-case O(VE) is predictable and directly aligns with the marking rubric.',
      tag: 'Discussion',
      createdAt: '2026-12-11T19:10:00Z',
      upvotes: 7,
    },
  ],
  'grp-os-5': [
    {
      id: 'msg-4',
      groupId: 'grp-os-5',
      authorId: 'stu-meiling',
      authorName: 'Mei-Ling Chen',
      authorAvatar: AVATAR_PATHS.meiling,
      authorRole: 'Creator',
      content:
        'Shared our annotated Producer-Consumer semaphore trace and Banker’s Algorithm worked examples. Let’s walk through page replacement anomalies on Saturday.',
      tag: 'Exam Prep',
      createdAt: '2026-12-10T14:00:00Z',
      upvotes: 6,
    },
  ],
  'grp-cn-5': [
    {
      id: 'msg-5',
      groupId: 'grp-cn-5',
      authorId: 'stu-kabir',
      authorName: 'Kabir Patel',
      authorAvatar: AVATAR_PATHS.rohan,
      authorRole: 'Creator',
      content:
        'Posted 15 CIDR subnetting practice drills with step-by-step masks. Try solving the first 8 in under 15 minutes.',
      tag: 'Exam Prep',
      createdAt: '2026-12-11T11:30:00Z',
      upvotes: 4,
    },
  ],
  'grp-dbms-4': [
    {
      id: 'msg-6',
      groupId: 'grp-dbms-4',
      authorId: 'stu-rohan',
      authorName: 'Rohan Verma',
      authorAvatar: AVATAR_PATHS.rohan,
      authorRole: 'Creator',
      content:
        'Added a visual comparison of 3NF vs BCNF decomposition preserving dependencies. Check the Resources tab!',
      tag: 'Notes',
      createdAt: '2026-12-09T17:45:00Z',
      upvotes: 8,
    },
  ],
};

export const INITIAL_RESOURCES: AcademicResource[] = [
  {
    id: 'res-1',
    title: 'Dynamic Programming Patterns & Complexity Cheat Sheet',
    subject: 'Data Structures & Algorithms',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 5',
    fileType: 'Notes',
    fileName: 'DP_Patterns_Cheat_Sheet.txt',
    fileSize: '420 KB',
    uploaderId: 'stu-ananya',
    uploaderName: 'Ananya Sharma',
    uploadDate: '2026-12-11',
    groupId: 'grp-dsa-5',
    groupName: 'Data Structures & Algorithms — Placement & Exam Prep',
    description:
      'Structured summary of 1D/2D DP states, LIS, LCS, Knapsack variants, and memoization-to-tabulation conversion checklist.',
    previewContent: `DYNAMIC PROGRAMMING PATTERNS — SEMESTER 5 REVISION
Author: Ananya Sharma | StudyCircle DSA Group

1. Identify State & Transition
   - Define dp[i] clearly in plain English before writing loops.
   - Base cases: smallest subproblems (i = 0 or empty prefix).

2. Common Categories
   - 0/1 Knapsack: Iterate capacity backwards in 1D space optimization.
   - Unbounded Knapsack: Iterate capacity forwards.
   - Longest Common Subsequence: O(m*n) time, O(min(m,n)) space.
   - Interval DP: Iterate by length len = 2..n, then start index i.

3. Complexity Checklist
   - Total States × Transitions per State = Time Complexity.`,
    downloads: 64,
  },
  {
    id: 'res-2',
    title: 'OS Synchronization, Semaphores & Deadlock Avoidance Guide',
    subject: 'Operating Systems',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 5',
    fileType: 'PDF',
    fileName: 'OS_Synchronization_Deadlocks_Guide.txt',
    fileSize: '1.2 MB',
    uploaderId: 'stu-meiling',
    uploaderName: 'Mei-Ling Chen',
    uploadDate: '2026-12-10',
    groupId: 'grp-os-5',
    groupName: 'Operating Systems — Concurrency & Kernel Concepts',
    description:
      'Annotated lecture notes covering Peterson’s solution, mutex locks, counting semaphores, Dining Philosophers, and Banker’s Algorithm.',
    previewContent: `OPERATING SYSTEMS — SYNCHRONIZATION & DEADLOCKS
Author: Mei-Ling Chen | StudyCircle OS Group

1. Critical Section Requirements
   - Mutual Exclusion
   - Progress
   - Bounded Waiting

2. Banker's Algorithm Safety Check
   - Need[i] = Max[i] - Allocation[i]
   - Find process i where Finish[i] == false and Need[i] <= Work
   - Update Work = Work + Allocation[i]; mark Finish[i] = true.`,
    downloads: 48,
  },
  {
    id: 'res-3',
    title: 'TCP Congestion Control & CIDR Subnetting Drill Pack',
    subject: 'Computer Networks',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 5',
    fileType: 'Past Paper',
    fileName: 'CN_Subnetting_TCP_Drills.txt',
    fileSize: '850 KB',
    uploaderId: 'stu-kabir',
    uploaderName: 'Kabir Patel',
    uploadDate: '2026-12-09',
    groupId: 'grp-cn-5',
    groupName: 'Computer Networks — Protocol Tracing & Exam Revision',
    description:
      '15 worked VLSM/CIDR subnetting problems plus TCP Reno AIMD cwnd graph questions from previous semester papers.',
    previewContent: `COMPUTER NETWORKS — SUBNETTING & TCP CONGESTION CONTROL
Author: Kabir Patel

Sample Problem 1:
Given 192.168.10.0/24, divide into 4 subnets supporting 50, 28, 12, and 6 hosts.
- Subnet A (50 hosts): /26 -> 192.168.10.0 - 192.168.10.63
- Subnet B (28 hosts): /27 -> 192.168.10.64 - 192.168.10.95
- Subnet C (12 hosts): /28 -> 192.168.10.96 - 192.168.10.111
- Subnet D (6 hosts):  /29 -> 192.168.10.112 - 192.168.10.119`,
    downloads: 53,
  },
  {
    id: 'res-4',
    title: 'DBMS Normalization (1NF to BCNF) & B+ Tree Indexing Slides',
    subject: 'Database Management Systems',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 4',
    fileType: 'Slides',
    fileName: 'DBMS_BCNF_Indexing_Slides.txt',
    fileSize: '2.4 MB',
    uploaderId: 'stu-rohan',
    uploaderName: 'Rohan Verma',
    uploadDate: '2026-12-07',
    groupId: 'grp-dbms-4',
    groupName: 'Database Management Systems — SQL & Normalization Lab',
    description:
      'Visual slide deck walking through functional dependencies, lossless join checks, dependency preservation, and B+ tree node splits.',
    previewContent: `DATABASE MANAGEMENT SYSTEMS — NORMALIZATION & INDEXING
Author: Rohan Verma

- 2NF: Eliminate partial dependencies on candidate keys.
- 3NF: Eliminate transitive dependencies (for X -> A, either X is superkey or A is prime).
- BCNF: For every non-trivial FD X -> A, X must be a superkey.
- Note: Every relation can be decomposed into BCNF losslessly, though not always dependency-preserving.`,
    downloads: 71,
  },
  {
    id: 'res-5',
    title: 'Modern React Hooks & REST API Integration Reference',
    subject: 'Web Development',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 6',
    fileType: 'Notes',
    fileName: 'React_REST_Architecture_Notes.txt',
    fileSize: '540 KB',
    uploaderId: 'stu-siddharth',
    uploaderName: 'Siddharth Rao',
    uploadDate: '2026-12-05',
    groupId: 'grp-web-6',
    groupName: 'Web Development — Full-Stack Architecture Circle',
    description:
      'Clean architectural patterns for React Router, context providers, optimistic state updates, and Express/MongoDB API contracts.',
    previewContent: `FULL-STACK WEB ARCHITECTURE REFERENCE
Author: Siddharth Rao

1. Separate API service adapters from UI components.
2. Validate payloads on both client and server boundaries.
3. Persist draft state safely in localStorage with versioned keys.`,
    downloads: 39,
  },
  {
    id: 'res-6',
    title: 'Gradient Descent, Bias-Variance & Regularization Formulas',
    subject: 'Machine Learning',
    course: 'B.Tech Computer Science (CSE)',
    semester: 'Semester 7',
    fileType: 'PDF',
    fileName: 'ML_Optimization_Regularization.txt',
    fileSize: '960 KB',
    uploaderId: 'stu-ananya',
    uploaderName: 'Ananya Sharma',
    uploadDate: '2026-12-03',
    groupId: 'grp-ml-7',
    groupName: 'Machine Learning — Math Foundations & Model Evaluation',
    description:
      'Compact formula sheet covering Ridge (L2), Lasso (L1), cross-entropy loss gradients, ROC-AUC, and cross-validation splits.',
    previewContent: `MACHINE LEARNING — OPTIMIZATION & EVALUATION
Author: Ananya Sharma

- L2 Regularization (Ridge): Adds lambda * ||w||^2, shrinks weights smoothly.
- L1 Regularization (Lasso): Adds lambda * ||w||_1, encourages sparsity.
- Precision = TP / (TP + FP), Recall = TP / (TP + FN).`,
    downloads: 44,
  },
];

export const INITIAL_SESSIONS: StudySession[] = [
  {
    id: 'ses-1',
    groupId: 'grp-dsa-5',
    groupName: 'Data Structures & Algorithms — Placement & Exam Prep',
    subject: 'Data Structures & Algorithms',
    title: 'Dynamic Programming & Graph Shortest Paths Mock Review',
    date: '2026-12-13',
    time: '6:30 PM – 8:00 PM',
    durationMinutes: 90,
    hostName: 'Ananya Sharma',
    mode: 'Online · Video Room',
    attendeeIds: ['stu-ananya', 'stu-demo-1', 'stu-meiling'],
  },
  {
    id: 'ses-2',
    groupId: 'grp-os-5',
    groupName: 'Operating Systems — Concurrency & Kernel Concepts',
    subject: 'Operating Systems',
    title: 'Virtual Memory Page Replacement & Thrashing Walkthrough',
    date: '2026-12-14',
    time: '11:00 AM – 12:30 PM',
    durationMinutes: 90,
    hostName: 'Mei-Ling Chen',
    mode: 'Campus Library',
    attendeeIds: ['stu-meiling', 'stu-demo-1'],
  },
  {
    id: 'ses-3',
    groupId: 'grp-cn-5',
    groupName: 'Computer Networks — Protocol Tracing & Exam Revision',
    subject: 'Computer Networks',
    title: 'Timed CIDR Subnetting & BGP Routing Past Paper Sprint',
    date: '2026-12-15',
    time: '6:00 PM – 7:15 PM',
    durationMinutes: 75,
    hostName: 'Kabir Patel',
    mode: 'Online · Video Room',
    attendeeIds: ['stu-kabir', 'stu-neha'],
  },
];

export const INITIAL_WEEKLY_ACTIVITY: WeeklyActivityDay[] = [
  { day: 'Mon', hours: 2.5, sessions: 2 },
  { day: 'Tue', hours: 3.0, sessions: 2 },
  { day: 'Wed', hours: 1.5, sessions: 1 },
  { day: 'Thu', hours: 3.5, sessions: 3 },
  { day: 'Fri', hours: 2.0, sessions: 1 },
  { day: 'Sat', hours: 4.0, sessions: 3 },
  { day: 'Sun', hours: 2.0, sessions: 2 },
];

export const INITIAL_GOALS: LearningGoal[] = [
  {
    id: 'goal-1',
    title: 'Complete 20 Graph & Dynamic Programming problems',
    subject: 'Data Structures & Algorithms',
    targetHours: 10,
    completedHours: 8,
    completed: false,
    dueDate: '2026-12-18',
  },
  {
    id: 'goal-2',
    title: 'Revise Deadlock Prevention & Paging Numericals',
    subject: 'Operating Systems',
    targetHours: 6,
    completedHours: 6,
    completed: true,
    dueDate: '2026-12-12',
  },
  {
    id: 'goal-3',
    title: 'Solve 3 Computer Networks Past Question Papers',
    subject: 'Computer Networks',
    targetHours: 5,
    completedHours: 3.5,
    completed: false,
    dueDate: '2026-12-20',
  },
];

export const INITIAL_ACTIVITY_LOGS: StudyActivityLog[] = [
  {
    id: 'log-1',
    subject: 'Data Structures & Algorithms',
    groupName: 'Data Structures & Algorithms — Placement & Exam Prep',
    hours: 2.0,
    notes: 'Solved 4 DP on grids problems and reviewed memoization transitions.',
    date: '2026-12-12',
  },
  {
    id: 'log-2',
    subject: 'Operating Systems',
    groupName: 'Operating Systems — Concurrency & Kernel Concepts',
    hours: 1.5,
    notes: 'Completed Banker’s algorithm safety sequence practice set.',
    date: '2026-12-11',
  },
  {
    id: 'log-3',
    subject: 'Computer Networks',
    groupName: 'Computer Networks — Protocol Tracing & Exam Revision',
    hours: 1.5,
    notes: 'Reviewed TCP Reno congestion window behavior and slow start.',
    date: '2026-12-10',
  },
];
