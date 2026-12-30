const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_lifelink';
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/lifelink_test';

const app = require('../app');
const User = require('../models/User');
const Item = require('../models/Item');
const Match = require('../models/Match');
const Claim = require('../models/Claim');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const Recovery = require('../models/Recovery');

describe('LifeLink End-to-End API & Matching Engine Tests', () => {
  let ownerToken;
  let finderToken;
  let adminToken;
  let lostItemId;
  let foundItemId;
  let claimId;
  let recoveryId;
  let conversationId;

  before(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    await Promise.all([
      User.deleteMany({}),
      Item.deleteMany({}),
      Match.deleteMany({}),
      Claim.deleteMany({}),
      Conversation.deleteMany({}),
      Message.deleteMany({}),
      Notification.deleteMany({}),
      Recovery.deleteMany({}),
    ]);

    await User.create({
      name: 'Test Admin',
      email: 'admin@test.local',
      password: 'Password123!',
      role: 'admin',
    });
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it('GET /api/health returns healthy status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('registers owner & finder users and logs in admin', async () => {
    const r1 = await request(app).post('/api/auth/register').send({
      name: 'Alice Owner',
      email: 'alice@test.local',
      password: 'Password123!',
      city: 'Bengaluru',
      area: 'Indiranagar',
    });
    assert.equal(r1.status, 201);
    ownerToken = r1.body.data.token;

    const r2 = await request(app).post('/api/auth/register').send({
      name: 'Bob Finder',
      email: 'bob@test.local',
      password: 'Password123!',
      city: 'Bengaluru',
      area: 'Indiranagar',
    });
    assert.equal(r2.status, 201);
    finderToken = r2.body.data.token;

    const rAdmin = await request(app).post('/api/auth/login').send({
      email: 'admin@test.local',
      password: 'Password123!',
    });
    assert.equal(rAdmin.status, 200);
    adminToken = rAdmin.body.data.token;
  });

  it('creates lost and found items and automatically generates a weighted match', async () => {
    const today = new Date().toISOString().slice(0, 10);

    const lostRes = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        type: 'lost',
        title: 'Sony WH-1000XM5 Headphones',
        category: 'Electronics',
        description: 'Matte black wireless noise cancelling headphones in gray hard case.',
        color: 'Black',
        brand: 'Sony',
        date: today,
        city: 'Bengaluru',
        area: 'Indiranagar',
      });
    assert.equal(lostRes.status, 201);
    lostItemId = lostRes.body.data.item._id;

    const foundRes = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${finderToken}`)
      .send({
        type: 'found',
        title: 'Sony WH-1000XM5 Wireless Headphones',
        category: 'Electronics',
        description: 'Found black wireless headphones inside a gray carrying case near metro.',
        color: 'Black',
        brand: 'Sony',
        date: today,
        city: 'Bengaluru',
        area: 'Indiranagar',
        verificationQuestion: 'What sticker is inside the case?',
      });
    assert.equal(foundRes.status, 201);
    foundItemId = foundRes.body.data.item._id;
    assert.ok(foundRes.body.data.matchesFound >= 1);

    const matchRes = await request(app)
      .get('/api/matches')
      .set('Authorization', `Bearer ${ownerToken}`);
    assert.equal(matchRes.status, 200);
    assert.equal(matchRes.body.data.matches.length, 1);
    assert.ok(matchRes.body.data.matches[0].score >= 85);
    assert.equal(matchRes.body.data.matches[0].classification, 'Strong Match');
  });

  it('detects duplicate reports before submission', async () => {
    const dupeRes = await request(app)
      .post('/api/items/check-duplicates')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        type: 'lost',
        title: 'Sony WH-1000XM5 Headphones',
        category: 'Electronics',
        description: 'Black wireless headphones in gray case',
        color: 'Black',
        city: 'Bengaluru',
        area: 'Indiranagar',
      });
    assert.equal(dupeRes.status, 200);
    assert.ok(dupeRes.body.data.duplicates.length >= 1);
  });

  it('submits ownership claim, approves it, and completes two-sided recovery', async () => {
    const claimRes = await request(app)
      .post('/api/claims')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        itemId: foundItemId,
        verificationAnswer: 'Blue NASA sticker on the inner mesh pocket.',
      });
    assert.equal(claimRes.status, 201);
    claimId = claimRes.body.data.claimId;

    // Owner cannot approve their own claim
    const unauthApprove = await request(app)
      .patch(`/api/claims/${claimId}/status`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ status: 'Approved' });
    assert.equal(unauthApprove.status, 403);

    // Finder approves claim
    const approveRes = await request(app)
      .patch(`/api/claims/${claimId}/status`)
      .set('Authorization', `Bearer ${finderToken}`)
      .send({ status: 'Approved' });
    assert.equal(approveRes.status, 200);

    const recList = await request(app)
      .get('/api/recoveries')
      .set('Authorization', `Bearer ${ownerToken}`);
    assert.equal(recList.status, 200);
    recoveryId = recList.body.data.recoveries[0]._id;

    // Finder confirms handover (still Initiated until Owner confirms)
    const step1 = await request(app)
      .patch(`/api/recoveries/${recoveryId}/confirm`)
      .set('Authorization', `Bearer ${finderToken}`)
      .send({});
    assert.equal(step1.status, 200);
    assert.equal(step1.body.data.recovery.status, 'Initiated');

    // Owner confirms receipt -> Completed & Item Returned
    const step2 = await request(app)
      .patch(`/api/recoveries/${recoveryId}/confirm`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({});
    assert.equal(step2.status, 200);
    assert.equal(step2.body.data.recovery.status, 'Completed');

    const itemAfter = await Item.findById(foundItemId);
    assert.equal(itemAfter.status, 'returned');
  });

  it('supports private messaging and DB-backed notifications', async () => {
    const foundItem = await Item.findById(foundItemId);
    const convRes = await request(app)
      .post('/api/messages/conversations')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        itemId: foundItemId,
        recipientId: foundItem.reporter,
      });
    assert.equal(convRes.status, 200);
    conversationId = convRes.body.data.conversation._id;

    const msgRes = await request(app)
      .post(`/api/messages/conversations/${conversationId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ content: 'Thank you for returning my headphones!' });
    assert.equal(msgRes.status, 201);

    const notifRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${finderToken}`);
    assert.equal(notifRes.status, 200);
    assert.ok(notifRes.body.data.unreadCount >= 1);
  });

  it('enforces role-based authorization on admin routes', async () => {
    const userDenied = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${ownerToken}`);
    assert.equal(userDenied.status, 403);

    const adminOk = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminOk.status, 200);
    assert.ok(adminOk.body.data.stats.completedRecoveries >= 1);
  });

  it('provides AI report assistance and live public stats', async () => {
    const aiRes = await request(app)
      .post('/api/ai/assist-report')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        type: 'found',
        text: 'Found a silver Apple MacBook charger near the cafe.',
      });
    assert.equal(aiRes.status, 200);
    assert.equal(aiRes.body.data.suggestion.category, 'Electronics');
    assert.equal(aiRes.body.data.suggestion.brand, 'Apple');
    assert.ok(aiRes.body.data.suggestion.verificationQuestion.length > 5);

    const statsRes = await request(app).get('/api/items/public-stats');
    assert.equal(statsRes.status, 200);
    assert.ok(typeof statsRes.body.data.itemsReturned === 'number');
  });
});
