import mongoose, { Document, Schema, Model } from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

mongoose.set('strictQuery', false);

export interface INote extends Document {
  title: string;
  content: string;
  author: {
    name: string;
    email: string;
  } | null;
  user: mongoose.Types.ObjectId | null;
  isOwnedBy(userId: string): boolean;
}

const noteSchema = new Schema<INote>({
  title: String,
  author: {
    name: String,
    email: String
  },
  content: String,
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: false
  }
});

// Method to check if note is owned by a specific user
noteSchema.methods.isOwnedBy = function(userId: string): boolean {
  return this.user && this.user.toString() === userId;
};

noteSchema.set('toJSON', {
  transform: (document: any, returnedObject: any) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
  }
});

// Create a function to get the Note model for a specific connection
export const getNoteModel = (connection: mongoose.Connection) => {
  return connection.model<INote>('Note', noteSchema);
};

// Function to connect to the production database
export const connectToDatabase = async () => {
  const url = process.env.MONGODB_URI;
  if (!url) {
    console.log('MongoDB URI is not defined in environment variables');
    process.exit(1);
  }

  try {
    await mongoose.connect(url, {
      dbName: 'noteApp'
    });
    console.log('connected to MongoDB');
  } catch (error) {
    console.log('error connecting to MongoDB:', error);
    process.exit(1);
  }
};

// Default export for production use
const Note = mongoose.model<INote>('Note', noteSchema);
export default Note;
