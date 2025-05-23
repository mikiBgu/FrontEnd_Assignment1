import app from './expressApp';
import { connectDB } from './config/database';
import { config } from './config/config';

// Connect to MongoDB
connectDB();

// Start the server
app.listen(config.port, () => {
  console.log(`Server is running in ${config.nodeEnv} mode on port ${config.port}`);
});