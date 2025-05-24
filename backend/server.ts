import app from './expressApp';
import { connectToDatabase } from './models/note';
import { config } from './config/config';

const startServer = async () => {
  await connectToDatabase();
  app.listen(config.port, () => {
    console.log(`Server is running in ${process.env.NODE_ENV} mode on port ${config.port}`);
  });
};

startServer();