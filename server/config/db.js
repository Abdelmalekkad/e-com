import dns from 'node:dns';
import mongoose from 'mongoose';

// Configure reliable DNS servers (Google & Cloudflare) to prevent c-ares querySrv EBADRESP errors on local ISP/router DNS
dns.setServers(['8.8.8.8', '1.1.1.1']);

/**
 * Connect to MongoDB Atlas
 * Establishes an asynchronous connection using Mongoose and the URI from environment variables.
 */
export const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error('MONGODB_URI is not defined in the environment variables (.env file).');
    }

    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
      family: 4, // Force IPv4 to avoid IPv6 connection delay on cellular/hotspot networks
    });

    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // Sanitize error message to avoid printing connection string with credentials
    console.error(`[Database Error] Connection failed: ${error.message}`);
    // Exit process with failure so server does not run in an invalid state
    process.exit(1);
  }
};

