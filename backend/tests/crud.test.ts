import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { NoteService } from '../services/noteService';
import { getNoteModel } from '../models/note';
import '@jest/globals';

let mongoServer: MongoMemoryServer;
let noteService: NoteService;
let testConnection: mongoose.Connection;
let TestNote: mongoose.Model<any>;

// Connect to the in-memory database before running any tests
beforeAll(async () => {
  // Disconnect from any existing connections
  await mongoose.disconnect();
  
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  
  // Create a new connection for tests with a specific database name
  testConnection = await mongoose.createConnection(mongoUri, {
    dbName: 'test'  // This sets the test database name
  });
  
  // Get the Note model for the test connection
  TestNote = getNoteModel(testConnection);
  
  // Create a new NoteService instance with the test model
  noteService = new NoteService(TestNote);
});

// Clear all test data after each test
afterEach(async () => {
  await TestNote.deleteMany({});
});

// Disconnect and stop server after all tests
afterAll(async () => {
  if (testConnection) {
    await testConnection.close();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
  // Ensure mongoose is disconnected
  await mongoose.disconnect();
});

describe('Note CRUD Operations', () => {
  // Test Create operation
  test('should create a new note', async () => {
    const noteData = {
      title: 'Test Note',
      content: 'Test Content',
      author: {
        name: 'Test Author',
        email: 'test@example.com'
      }
    };

    const note = await noteService.createNote(noteData, 'Test Author');

    expect(note).toBeDefined();
    expect(note.title).toBe(noteData.title);
    expect(note.content).toBe(noteData.content);
    expect(note.author?.name).toBe(noteData.author.name);
    expect(note.author?.email).toBe(noteData.author.email);
    expect(note).toHaveProperty('id');
  });

  // Test Read operation with pagination
  test('should read notes with pagination', async () => {
    // Create 15 test notes
    const notes = Array.from({ length: 15 }, (_, i) => ({
      title: `Note ${i}`,
      content: `Content ${i}`,
      author: {
        name: 'Test Author',
        email: 'test@example.com'
      }
    }));

    await Promise.all(notes.map(note => noteService.createNote(note, 'Test Author')));

    const result = await noteService.getAllNotes({ page: 1, limit: 10, perPage: 10 });

    expect(result.data).toHaveLength(10); // Should return max 10 notes
    expect(result.total).toBe(15);
    expect(result.data[0].title).toBe('Note 14'); // Should be newest first
  });

  // Test Update operation
  test('should update a note', async () => {
      const note = await noteService.createNote({
      title: 'Original Title',
      content: 'Original Content',
      author: {
        name: 'Original Author',
        email: 'original@example.com'
      }
    }, 'Test Author');

    const updatedData = {
      title: 'Updated Title',
      content: 'Updated Content',
      author: {
        name: 'Updated Author',
        email: 'updated@example.com'
      }
    };

    const updatedNote = await noteService.updateNote(note.id.toString(), updatedData, 'Test Author');

    expect(updatedNote).toBeDefined();
    expect(updatedNote?.title).toBe(updatedData.title);
    expect(updatedNote?.content).toBe(updatedData.content);
    expect(updatedNote?.author?.name).toBe(updatedData.author.name);
    expect(updatedNote?.author?.email).toBe(updatedData.author.email);
    expect(updatedNote?.id.toString()).toBe(note.id.toString());
  });

  // Test Delete operation
  test('should delete a note', async () => {
    const note = await noteService.createNote({
      title: 'To Be Deleted',
      content: 'This note will be deleted',
      author: {
        name: 'Test Author',
        email: 'test@example.com'
      }
    }, 'Test Author');

    await noteService.deleteNote(note.id.toString(), 'Test Author');

    // Verify note is deleted
    const result = await noteService.getAllNotes({ page: 1, limit: 10, perPage: 10 });
    expect(result.data).toHaveLength(0);
    expect(result.total).toBe(0);

    // Verify trying to get deleted note returns null
    const deletedNote = await noteService.getNoteById(note.id.toString());
    expect(deletedNote).toBeNull();
  });

  // Test Get Note By Index
  test('should get note by index', async () => {
    const notes = Array.from({ length: 3 }, (_, i) => ({
      title: `Note ${i}`,
      content: `Content ${i}`,
      author: {
        name: 'Test Author',
        email: 'test@example.com'
      }
    }));

    await Promise.all(notes.map(note => noteService.createNote(note, 'Test Author')));

    const note = await noteService.getNoteByIndex(1);
    expect(note).toBeDefined();
    expect(note?.title).toBe('Note 1');
  });

  // Test Update Note By Index
  test('should update note by index', async () => {
    const notes = Array.from({ length: 3 }, (_, i) => ({
      title: `Note ${i}`,
      content: `Content ${i}`,
      author: {
        name: 'Test Author',
        email: 'test@example.com'
      }
    }));

    await Promise.all(notes.map(note => noteService.createNote(note, 'Test Author')));

    const updatedData = {
      title: 'Updated Title',
      content: 'Updated Content'
    };

    const updatedNote = await noteService.updateNoteByIndex(1, updatedData, 'Test Author');
    expect(updatedNote).toBeDefined();
    expect(updatedNote?.title).toBe(updatedData.title);
    expect(updatedNote?.content).toBe(updatedData.content);
  });

  // Test Delete Note By Index
  test('should delete note by index', async () => {
    const notes = Array.from({ length: 3 }, (_, i) => ({
      title: `Note ${i}`,
      content: `Content ${i}`,
      author: {
        name: 'Test Author',
        email: 'test@example.com'
      }
    }));

      await Promise.all(notes.map(note => noteService.createNote(note, 'Test Author')));

    const deletedNote = await noteService.deleteNoteByIndex(1, 'Test Author');
    expect(deletedNote).toBeDefined();

    const result = await noteService.getAllNotes({ page: 1, limit: 10, perPage: 10 });
    expect(result.data).toHaveLength(2);
  });
});
