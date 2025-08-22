import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../expressApp';
import User from '../models/user';
import Note from '../models/note';
import '@jest/globals';

declare const jest: any;
declare const describe: any;
declare const beforeAll: any;
declare const afterAll: any;
declare const beforeEach: any;
declare const it: any;
declare const expect: any;

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Note.deleteMany({});
});

describe('Note API Tests', () => {
  it('should successfully register a new user', async () => {
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      username: 'testuser',
      password: 'password123'
    };
    
    const response = await request(app)
      .post('/api/users/register')
      .send(userData);
      
    expect(response.status).toBe(201);
    expect(response.body.message).toBe('User registered successfully');
    
    // Verify user in database
    const user = await User.findOne({ username: userData.username });
    expect(user).toBeDefined();
    expect(user?.name).toBe(userData.name);
    expect(user?.email).toBe(userData.email);
    expect(user?.username).toBe(userData.username);
  });

  it('should login successfully and return auth token', async () => {
    // First create a user
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      username: 'testuser',
      password: 'password123'
    };
    await request(app).post('/api/users/register').send(userData);
    
    // Then try to login
    const loginResponse = await request(app)
      .post('/api/users/login')
      .send({
        username: 'testuser',
        password: 'password123'
      });
      
    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body).toHaveProperty('token');
    expect(loginResponse.body).toHaveProperty('user');
    expect(loginResponse.body.user.name).toBe('Test User');
    expect(loginResponse.body.user.email).toBe('test@example.com');
    expect(loginResponse.body.user.username).toBe('testuser');
  });

  it('should create a new note when user is authenticated', async () => {
    // Create and login user first
    const token = await loginUser();
    
    const noteData = {
      title: 'Test Note',
      content: 'This is a test note'
    };
    
    const response = await request(app)
      .post('/api/notes')
      .set('Authorization', `Bearer ${token}`)
      .send(noteData);
      
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('title', noteData.title);
    expect(response.body).toHaveProperty('content', noteData.content);
    expect(response.body).toHaveProperty('user');
    expect(response.body).toHaveProperty('id');
  });

  it('should read an existing note', async () => {
    // Create user, login, and create a note first
    const token = await loginUser();
    const note = await createTestNote(token);
    
    const response = await request(app)
      .get(`/api/notes/${note.id}`);
      
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('title', note.title);
    expect(response.body).toHaveProperty('content', note.content);
    expect(response.body).toHaveProperty('user');
    expect(response.body).toHaveProperty('id', note.id);
  });

  it('should update note only if user is owner', async () => {
    // Create first user and note
    const token1 = await loginUser();
    const note = await createTestNote(token1);
    
    // Update as owner
    const updateResponse = await request(app)
      .put(`/api/notes/${note.id}`)
      .set('Authorization', `Bearer ${token1}`)
      .send({ title: 'Updated Title' });
      
    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.title).toBe('Updated Title');
    expect(updateResponse.body.content).toBe(note.content); // Content should remain unchanged
    
    // Create second user and try to update same note
    const token2 = await loginUser('user2', 'test2@example.com');
    const unauthorizedResponse = await request(app)
      .put(`/api/notes/${note.id}`)
      .set('Authorization', `Bearer ${token2}`)
      .send({ title: 'Unauthorized Update' });
      
    expect(unauthorizedResponse.status).toBe(404); // Returns 404 for access denied
  });

  it('should delete note only if user is owner', async () => {
    // Create first user and note
    const token1 = await loginUser();
    const note = await createTestNote(token1);
    
    // Try to delete as another user first
    const token2 = await loginUser('user2', 'test2@example.com');
    const unauthorizedResponse = await request(app)
      .delete(`/api/notes/${note.id}`)
      .set('Authorization', `Bearer ${token2}`);
      
    expect(unauthorizedResponse.status).toBe(404); // Returns 404 for access denied
    
    // Delete as owner
    const deleteResponse = await request(app)
      .delete(`/api/notes/${note.id}`)
      .set('Authorization', `Bearer ${token1}`);
      
    expect(deleteResponse.status).toBe(204);
    
    // Verify note is deleted
    const getResponse = await request(app).get(`/api/notes/${note.id}`);
    expect(getResponse.status).toBe(404);
  });
});

// Helper Functions
async function loginUser(username = 'testuser', email = 'test@example.com') {
  const userData = {
    name: 'Test User',
    email: email,
    username: username,
    password: 'password123'
  };
  
  await request(app).post('/api/users/register').send(userData);
  const loginResponse = await request(app)
    .post('/api/users/login')
    .send({
      username: username,
      password: 'password123'
    });
    
  return loginResponse.body.token;
}

async function createTestNote(token: string) {
  const noteData = {
    title: 'Test Note',
    content: 'This is a test note'
  };
  
  const response = await request(app)
    .post('/api/notes')
    .set('Authorization', `Bearer ${token}`)
    .send(noteData);
    
  return response.body;
}
