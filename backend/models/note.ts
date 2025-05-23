import mongoose, { Document, Schema, Model } from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

mongoose.set('strictQuery', false);

const url = process.env.MONGODB_URI;

if (!url) {
  console.log('MongoDB URI is not defined in environment variables');
  process.exit(1);
}

console.log('connecting to', url);

mongoose.connect(url, {
  dbName: 'noteApp'
})
  .then(() => {
    console.log('connected to MongoDB');
  })
  .catch((error: Error) => {
    console.log('error connecting to MongoDB:', error.message);
  });

export interface INote extends Document {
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

noteSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
  }
});

const Note: Model<INote> = mongoose.model<INote>('Note', noteSchema);

export default Note;
