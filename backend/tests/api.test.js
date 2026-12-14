import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../server.js';
import { User } from '../models/User.js';
import { StudyGroup } from '../models/StudyGroup.js';
import { seedDatabase } from '../utils/seed.js';
import { AVATARS_UPLOAD_DIR, RESOURCES_UPLOAD_DIR } from '../middleware/uploadMiddleware.js';

let mongoServer;
const createdUploadFiles = [];

function cleanCreatedUploads() {
  for (const filePath of createdUploadFiles) {
    try {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch {
      // ignore cleanup error
    }
  }
}

describe('StudyCircle REST API Complete QA Audit Suite', () => {
  let tokenAarav = '';
  let tokenPriya = '';
  let tokenRohan = '';
  let userPriyaId = '';
  let createdGroupId = '';
  let privateGroupId = '';
  let createdMessageId = '';
  let uploadedPdfResourceId = '';
  let privateResourceId = '';
  let createdSessionId = '';
  let priyaGoalId = '';
  let aaravGoalId = '';

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
    await seedDatabase({ closeOnDone: false });
  });

  after(async () => {
    cleanCreatedUploads();
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('1. Health check & 404 handling', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');

    const notFound = await request(app).get('/api/unknown-endpoint');
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body.success, false);
  });

  describe('2. Authentication & MongoDB Password Hashing QA', () => {
    it('rejects registration with missing required fields (400)', async () => {
      const res = await request(app).post('/api/auth/register').send({
        fullName: 'Missing Fields',
        email: 'missing@campus.edu',
      });
      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
    });

    it('rejects registration with already existing email (409)', async () => {
      const res = await request(app).post('/api/auth/register').send({
        fullName: 'Duplicate Aarav',
        email: 'aarav.mehta@campus.edu',
        password: 'password123',
        college: 'NIT',
        course: 'B.Tech Computer Science (CSE)',
        semester: 'Semester 5',
      });
      assert.equal(res.status, 409);
      assert.equal(res.body.success, false);
    });

    it('registers a new student, returns JWT, and hashes password in MongoDB', async () => {
      const rawPassword = 'securePassword123';
      const res = await request(app).post('/api/auth/register').send({
        fullName: 'Priya Nair',
        email: 'priya.nair@campus.edu',
        password: rawPassword,
        college: 'Anna University',
        course: 'B.Tech Computer Science (CSE)',
        semester: 'Semester 5',
      });
      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.ok(res.body.token);
      assert.equal(res.body.user.email, 'priya.nair@campus.edu');
      assert.equal('password' in res.body.user, false);

      tokenPriya = res.body.token;
      userPriyaId = res.body.user.id;

      // Verify directly in MongoDB that password is bcrypt-hashed
      const dbUser = await User.findById(userPriyaId).select('+password');
      assert.ok(dbUser);
      assert.notEqual(dbUser.password, rawPassword);
      assert.match(dbUser.password, /^\$2[aby]\$/);
    });

    it('handles login with valid credentials, incorrect password, and unregistered email', async () => {
      const unregistered = await request(app).post('/api/auth/login').send({
        email: 'nobody.here@campus.edu',
        password: 'password123',
      });
      assert.equal(unregistered.status, 401);

      const wrongPass = await request(app).post('/api/auth/login').send({
        email: 'aarav.mehta@campus.edu',
        password: 'wrong-password',
      });
      assert.equal(wrongPass.status, 401);

      const valid = await request(app).post('/api/auth/login').send({
        email: 'aarav.mehta@campus.edu',
        password: 'password123',
      });
      assert.equal(valid.status, 200);
      assert.ok(valid.body.token);
      assert.equal(valid.body.user.fullName, 'Aarav Mehta');
      tokenAarav = valid.body.token;

      const rohanRes = await request(app).post('/api/auth/login').send({
        email: 'rohan.verma@campus.edu',
        password: 'password123',
      });
      tokenRohan = rohanRes.body.token;
    });

    it('blocks protected routes with missing or invalid tokens and allows valid tokens', async () => {
      const noToken = await request(app).get('/api/auth/me');
      assert.equal(noToken.status, 401);

      const invalidToken = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');
      assert.equal(invalidToken.status, 401);

      const validMe = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(validMe.status, 200);
      assert.equal(validMe.body.user.id, userPriyaId);

      // Update profile + upload avatar
      const updateRes = await request(app)
        .put('/api/users/me')
        .set('Authorization', `Bearer ${tokenPriya}`)
        .send({
          bio: 'Updated bio for Semester 5 exam prep.',
          college: 'Anna University CEG',
        });
      assert.equal(updateRes.status, 200);
      assert.equal(updateRes.body.user.college, 'Anna University CEG');

      const pngBytes = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        'base64'
      );
      const avatarRes = await request(app)
        .post('/api/users/me/avatar')
        .set('Authorization', `Bearer ${tokenPriya}`)
        .attach('avatar', pngBytes, { filename: 'avatar.png', contentType: 'image/png' });
      assert.equal(avatarRes.status, 200);
      assert.ok(avatarRes.body.avatarUrl.startsWith('/uploads/avatars/'));
      createdUploadFiles.push(path.join(AVATARS_UPLOAD_DIR, path.basename(avatarRes.body.avatarUrl)));
    });
  });

  describe('3. Study Groups QA', () => {
    it('blocks unauthenticated protected group operations', async () => {
      const unauthCreate = await request(app).post('/api/groups').send({
        name: 'Unauthorized Group',
        subject: 'Math',
        course: 'CSE',
        semester: 'Semester 1',
        description: 'Should be rejected without auth.',
      });
      assert.equal(unauthCreate.status, 401);

      const unauthCreated = await request(app).get('/api/groups/created');
      assert.equal(unauthCreated.status, 401);

      const unauthJoined = await request(app).get('/api/groups/joined');
      assert.equal(unauthJoined.status, 401);
    });

    it('creates, lists, searches, filters, joins, prevents duplicates & over-capacity, and leaves groups', async () => {
      const createRes = await request(app)
        .post('/api/groups')
        .set('Authorization', `Bearer ${tokenAarav}`)
        .send({
          name: 'Compilers & Automata Study Circle',
          subject: 'Theory of Computation',
          course: 'B.Tech Computer Science (CSE)',
          semester: 'Semester 5',
          description: 'Practicing DFA minimization, CFG simplifications, and LL(1) parsers together.',
          rules: ['Share worked proofs before group call.'],
          privacy: 'Public',
          maxMembers: 2,
        });
      assert.equal(createRes.status, 201);
      createdGroupId = createRes.body.group.id;

      // Create a private group for access-control verification
      const privRes = await request(app)
        .post('/api/groups')
        .set('Authorization', `Bearer ${tokenAarav}`)
        .send({
          name: 'Private Honors Research Seminar',
          subject: 'Machine Learning',
          course: 'B.Tech Computer Science (CSE)',
          semester: 'Semester 7',
          description: 'Invite-only research reading group for honors students.',
          privacy: 'Private',
          maxMembers: 5,
        });
      assert.equal(privRes.status, 201);
      privateGroupId = privRes.body.group.id;

      // Non-member cannot view Private group details
      const privBlocked = await request(app)
        .get(`/api/groups/${privateGroupId}`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(privBlocked.status, 403);

      // Get all public groups (must not expose unjoined private groups)
      const listRes = await request(app).get('/api/groups');
      assert.equal(listRes.status, 200);
      assert.equal(listRes.body.groups.some((g) => g.privacy === 'Private'), false);

      // Search & filter by subject + semester
      const filtered = await request(app).get(
        '/api/groups?subject=Theory%20of%20Computation&semester=Semester%205&search=Compilers'
      );
      assert.equal(filtered.status, 200);
      assert.equal(filtered.body.count, 1);
      assert.equal(filtered.body.groups[0].id, createdGroupId);

      // Get group details
      const detailRes = await request(app).get(`/api/groups/${createdGroupId}`);
      assert.equal(detailRes.status, 200);
      assert.equal(detailRes.body.group.name, 'Compilers & Automata Study Circle');

      // Join group (reaches maxMembers = 2)
      const joinRes = await request(app)
        .post(`/api/groups/${createdGroupId}/join`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(joinRes.status, 200);
      assert.equal(joinRes.body.group.members.length, 2);

      // Duplicate join returns 409
      const dupJoin = await request(app)
        .post(`/api/groups/${createdGroupId}/join`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(dupJoin.status, 409);

      // Over maximum capacity returns 400
      const overCap = await request(app)
        .post(`/api/groups/${createdGroupId}/join`)
        .set('Authorization', `Bearer ${tokenRohan}`);
      assert.equal(overCap.status, 400);

      // Leave group
      const leaveRes = await request(app)
        .post(`/api/groups/${createdGroupId}/leave`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(leaveRes.status, 200);
      assert.equal(leaveRes.body.group.members.length, 1);

      // Re-join Priya for subsequent tests
      const rejoinRes = await request(app)
        .post(`/api/groups/${createdGroupId}/join`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(rejoinRes.status, 200);
    });
  });

  describe('4. Group Discussions QA', () => {
    it('prevents non-members from posting, posts/fetches messages, handles upvotes, and enforces owner-only deletion', async () => {
      const nonMember = await request(app)
        .post(`/api/messages/${createdGroupId}`)
        .set('Authorization', `Bearer ${tokenRohan}`)
        .send({ content: 'Non-member message attempt', tag: 'Question' });
      assert.equal(nonMember.status, 403);

      const postRes = await request(app)
        .post(`/api/messages/${createdGroupId}`)
        .set('Authorization', `Bearer ${tokenPriya}`)
        .send({ content: 'Can we review Chomsky Normal Form proofs?', tag: 'Question' });
      assert.equal(postRes.status, 201);
      createdMessageId = postRes.body.message.id;

      const listRes = await request(app)
        .get(`/api/messages/${createdGroupId}`)
        .set('Authorization', `Bearer ${tokenAarav}`);
      assert.equal(listRes.status, 200);
      assert.ok(listRes.body.messages.some((m) => m.id === createdMessageId));

      // Upvote
      const upRes = await request(app)
        .post(`/api/messages/${createdMessageId}/upvote`)
        .set('Authorization', `Bearer ${tokenAarav}`);
      assert.equal(upRes.status, 200);
      assert.equal(upRes.body.message.upvotes, 1);
      assert.equal(upRes.body.message.upvotedByCurrentUser, true);

      // Remove upvote
      const unvoteRes = await request(app)
        .delete(`/api/messages/${createdMessageId}/upvote`)
        .set('Authorization', `Bearer ${tokenAarav}`);
      assert.equal(unvoteRes.status, 200);
      assert.equal(unvoteRes.body.message.upvotes, 0);
      assert.equal(unvoteRes.body.message.upvotedByCurrentUser, false);

      // Cannot delete another user's message
      const otherDel = await request(app)
        .delete(`/api/messages/${createdMessageId}`)
        .set('Authorization', `Bearer ${tokenAarav}`);
      assert.equal(otherDel.status, 403);

      // Author can delete own message
      const ownDel = await request(app)
        .delete(`/api/messages/${createdMessageId}`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(ownDel.status, 200);

      // Private group messages blocked for non-members
      const privMsgsBlocked = await request(app)
        .get(`/api/messages/${privateGroupId}`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(privMsgsBlocked.status, 403);
    });
  });

  describe('5. Resources & Multer Uploads QA', () => {
    it('uploads a valid PDF, rejects invalid file types and oversized files, searches, downloads with counter increment, manages favourites, and enforces access control', async () => {
      // Unauthenticated upload blocked
      const unauthUpload = await request(app)
        .post('/api/resources')
        .field('title', 'No Auth PDF')
        .field('subject', 'OS');
      assert.equal(unauthUpload.status, 401);

      // Invalid file type (.exe) rejected
      const invalidType = await request(app)
        .post('/api/resources')
        .set('Authorization', `Bearer ${tokenAarav}`)
        .field('title', 'Invalid Binary')
        .field('subject', 'Operating Systems')
        .attach('file', Buffer.from('MZ'), {
          filename: 'script.exe',
          contentType: 'application/octet-stream',
        });
      assert.equal(invalidType.status, 400);

      // Oversized file (>10 MB) rejected with 400
      const oversizedBuffer = Buffer.alloc(10 * 1024 * 1024 + 1024, 0x41);
      const oversizedRes = await request(app)
        .post('/api/resources')
        .set('Authorization', `Bearer ${tokenAarav}`)
        .field('title', 'Too Large PDF')
        .field('subject', 'Operating Systems')
        .field('fileType', 'PDF')
        .attach('file', oversizedBuffer, {
          filename: 'huge.pdf',
          contentType: 'application/pdf',
        });
      assert.equal(oversizedRes.status, 400);
      assert.match(oversizedRes.body.message, /exceeds/i);

      // Valid PDF upload
      const pdfBytes = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF', 'utf-8');
      const uploadPdf = await request(app)
        .post('/api/resources')
        .set('Authorization', `Bearer ${tokenAarav}`)
        .field('title', 'Compiler Construction PDF Guide')
        .field('subject', 'Theory of Computation')
        .field('course', 'B.Tech Computer Science (CSE)')
        .field('semester', 'Semester 5')
        .field('fileType', 'PDF')
        .field('description', 'Complete PDF notes on lexical and syntax analysis.')
        .field('groupId', createdGroupId)
        .attach('file', pdfBytes, {
          filename: 'compiler_guide.pdf',
          contentType: 'application/pdf',
        });
      assert.equal(uploadPdf.status, 201);
      uploadedPdfResourceId = uploadPdf.body.resource.id;
      assert.equal(uploadPdf.body.resource.fileType, 'PDF');
      assert.equal(uploadPdf.body.resource.downloads, 0);

      // Track uploaded disk files for cleanup
      for (const f of fs.readdirSync(RESOURCES_UPLOAD_DIR)) {
        if (f !== '.gitkeep') {
          createdUploadFiles.push(path.join(RESOURCES_UPLOAD_DIR, f));
        }
      }

      // Retrieve & search resources
      const allRes = await request(app).get('/api/resources');
      assert.equal(allRes.status, 200);
      assert.ok(allRes.body.resources.some((r) => r.id === uploadedPdfResourceId));

      const searchRes = await request(app).get('/api/resources?search=Compiler%20Construction');
      assert.equal(searchRes.status, 200);
      assert.equal(searchRes.body.count, 1);

      // Download & verify count increments
      const dlRes = await request(app).get(`/api/resources/${uploadedPdfResourceId}/download`);
      assert.equal(dlRes.status, 200);
      assert.match(dlRes.headers['content-type'], /application\/pdf/);

      const afterDl = await request(app).get(`/api/resources/${uploadedPdfResourceId}`);
      assert.equal(afterDl.status, 200);
      assert.equal(afterDl.body.resource.downloads, 1);

      // Favourites add, retrieve, remove
      const unauthFav = await request(app).get('/api/resources/favourites');
      assert.equal(unauthFav.status, 401);

      const addFav = await request(app)
        .post(`/api/resources/${uploadedPdfResourceId}/favourite`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(addFav.status, 200);
      assert.ok(addFav.body.favouriteResourceIds.includes(uploadedPdfResourceId));

      const getFavs = await request(app)
        .get('/api/resources/favourites')
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(getFavs.status, 200);
      assert.equal(getFavs.body.resources.length, 1);

      const delFav = await request(app)
        .delete(`/api/resources/${uploadedPdfResourceId}/favourite`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(delFav.status, 200);
      assert.equal(delFav.body.favouriteResourceIds.includes(uploadedPdfResourceId), false);

      // Private group resource access permission check
      const privUpload = await request(app)
        .post('/api/resources')
        .set('Authorization', `Bearer ${tokenAarav}`)
        .field('title', 'Private Seminar Paper')
        .field('subject', 'Machine Learning')
        .field('fileType', 'Notes')
        .field('groupId', privateGroupId);
      assert.equal(privUpload.status, 201);
      privateResourceId = privUpload.body.resource.id;

      const privGetBlocked = await request(app)
        .get(`/api/resources/${privateResourceId}`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(privGetBlocked.status, 403);

      const privDlBlocked = await request(app)
        .get(`/api/resources/${privateResourceId}/download`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(privDlBlocked.status, 403);
    });
  });

  describe('6. Study Sessions QA', () => {
    it('validates required fields, creates sessions, retrieves sessions, prevents duplicate RSVP, and cancels RSVP', async () => {
      // Missing required fields
      const badSession = await request(app)
        .post('/api/sessions')
        .set('Authorization', `Bearer ${tokenAarav}`)
        .send({ groupId: createdGroupId, title: '' });
      assert.equal(badSession.status, 400);

      // Invalid durationMinutes
      const badDuration = await request(app)
        .post('/api/sessions')
        .set('Authorization', `Bearer ${tokenAarav}`)
        .send({
          groupId: createdGroupId,
          title: 'Too Short Session',
          date: '2026-12-20',
          time: '7:00 PM',
          durationMinutes: 5,
        });
      assert.equal(badDuration.status, 400);

      // Create valid session
      const createRes = await request(app)
        .post('/api/sessions')
        .set('Authorization', `Bearer ${tokenAarav}`)
        .send({
          groupId: createdGroupId,
          title: 'LL(1) Parsing Table Walkthrough',
          date: '2026-12-20',
          time: '7:00 PM',
          durationMinutes: 60,
          mode: 'Online · Video Room',
        });
      assert.equal(createRes.status, 201);
      createdSessionId = createRes.body.session.id;

      // Retrieve all upcoming sessions
      const listRes = await request(app).get('/api/sessions');
      assert.equal(listRes.status, 200);
      assert.ok(listRes.body.sessions.some((s) => s.id === createdSessionId));

      // Retrieve sessions by group
      const byGroup = await request(app).get(`/api/sessions/group/${createdGroupId}`);
      assert.equal(byGroup.status, 200);
      assert.equal(byGroup.body.count, 1);

      // RSVP to session
      const rsvpRes = await request(app)
        .post(`/api/sessions/${createdSessionId}/rsvp`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(rsvpRes.status, 200);
      assert.ok(rsvpRes.body.session.attendeeIds.includes(userPriyaId));

      // Prevent duplicate RSVP (409)
      const dupRsvp = await request(app)
        .post(`/api/sessions/${createdSessionId}/rsvp`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(dupRsvp.status, 409);

      // Cancel RSVP
      const cancelRes = await request(app)
        .delete(`/api/sessions/${createdSessionId}/rsvp`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(cancelRes.status, 200);
      assert.equal(cancelRes.body.session.attendeeIds.includes(userPriyaId), false);
    });
  });

  describe('7. Study Progress & Privacy Isolation QA', () => {
    it('creates/updates/completes/deletes goals, logs activity, retrieves weekly summary, and isolates student progress', async () => {
      // Create goal for Priya
      const createGoal = await request(app)
        .post('/api/progress/goals')
        .set('Authorization', `Bearer ${tokenPriya}`)
        .send({
          title: 'Finish Compiler Parsing Unit',
          subject: 'Theory of Computation',
          targetHours: 4,
          dueDate: '2026-12-25',
        });
      assert.equal(createGoal.status, 201);
      priyaGoalId = createGoal.body.goal.id;

      // Update goal
      const updateGoal = await request(app)
        .patch(`/api/progress/goals/${priyaGoalId}`)
        .set('Authorization', `Bearer ${tokenPriya}`)
        .send({ title: 'Finish Compiler Parsing & AST Unit', targetHours: 5 });
      assert.equal(updateGoal.status, 200);
      assert.equal(updateGoal.body.goal.title, 'Finish Compiler Parsing & AST Unit');
      assert.equal(updateGoal.body.goal.targetHours, 5);

      // Log study activity
      const logRes = await request(app)
        .post('/api/progress/logs')
        .set('Authorization', `Bearer ${tokenPriya}`)
        .send({
          subject: 'Theory of Computation',
          groupName: 'Compilers & Automata Study Circle',
          hours: 2.5,
          notes: 'Built SLR(1) automaton table.',
        });
      assert.equal(logRes.status, 201);

      // Weekly activity & summary
      const weeklyRes = await request(app)
        .get('/api/progress/weekly')
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(weeklyRes.status, 200);
      assert.equal(weeklyRes.body.weeklyActivity.length, 7);

      const summaryRes = await request(app)
        .get('/api/progress/summary')
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(summaryRes.status, 200);
      assert.equal(summaryRes.body.summary.totalWeeklyHours, 2.5);
      assert.equal(summaryRes.body.goals[0].completedHours, 2.5);

      // Mark goal completed
      const toggleRes = await request(app)
        .patch(`/api/progress/goals/${priyaGoalId}/toggle`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(toggleRes.status, 200);
      assert.equal(toggleRes.body.goal.completed, true);

      // Privacy isolation: Aarav has his own goals, Priya cannot access or mutate them
      const aaravGoals = await request(app)
        .get('/api/progress/goals')
        .set('Authorization', `Bearer ${tokenAarav}`);
      assert.equal(aaravGoals.status, 200);
      aaravGoalId = aaravGoals.body.goals[0].id;
      assert.equal(aaravGoals.body.goals.some((g) => g.id === priyaGoalId), false);

      const priyaGoals = await request(app)
        .get('/api/progress/goals')
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(priyaGoals.body.goals.some((g) => g.id === aaravGoalId), false);

      const priyaUpdateAarav = await request(app)
        .patch(`/api/progress/goals/${aaravGoalId}`)
        .set('Authorization', `Bearer ${tokenPriya}`)
        .send({ title: 'Tampered' });
      assert.equal(priyaUpdateAarav.status, 403);

      const priyaDeleteAarav = await request(app)
        .delete(`/api/progress/goals/${aaravGoalId}`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(priyaDeleteAarav.status, 403);

      // Priya deletes her own goal
      const deleteOwn = await request(app)
        .delete(`/api/progress/goals/${priyaGoalId}`)
        .set('Authorization', `Bearer ${tokenPriya}`);
      assert.equal(deleteOwn.status, 200);
    });
  });

  describe('8. Database Integrity Verification', () => {
    it('verifies referential integrity and clean seeded + mutated database state', async () => {
      const group = await StudyGroup.findById(createdGroupId);
      assert.ok(group);
      assert.equal(group.members.length, 2);
      const creatorCount = group.members.filter((m) => m.role === 'Creator').length;
      assert.equal(creatorCount, 1);
    });
  });
});
