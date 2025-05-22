import dotenv from 'dotenv';
import app from './expressApp';

dotenv.config();

const port = process.env.PORT || 3001;

// Start the server
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});