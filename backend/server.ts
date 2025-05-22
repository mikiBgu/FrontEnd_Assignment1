import dotenv from 'dotenv';
import mongoose, { Document, Schema, Model } from 'mongoose';

dotenv.config({ path: '../.env' });

const url = process.env.MONGODB_URI;

if (!url) {
  console.log('MongoDB URI is not defined in environment variables');
  process.exit(1);
}

mongoose.set('strictQuery', false);

mongoose.connect(url, {
  dbName: 'noteApp'
})
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch((error: Error) => {
    console.log('Error connecting to MongoDB:', error.message);
  });

interface INote extends Document {
  title: string;
  author: {
    name: string;
    email: string;
  } | null;
  content: string;
}

const noteSchema = new Schema<INote>({
  title: String,
  author: {
    name: String,
    email: String
  },
  content: String
});

const Note: Model<INote> = mongoose.model<INote>('Note', noteSchema);

const note = new Note({
  title: 'Getting Started with HTML',
  author: {
    name: 'John Doe',
    email: 'john@example.com'
  },
  content: 'HTML is easy'
});

note.save().then((result: INote) => {
  console.log('note saved!');
  mongoose.connection.close();
});