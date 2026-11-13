import path from 'node:path';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

// Load environment variables from server/.env regardless of execution working directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function main() {
  console.log('\n======================================================');
  console.log('   AutoZone DZ — Administrator Promotion Tool         ');
  console.log('======================================================\n');

  // 1. Establish database connection
  try {
    await connectDB();
  } catch (dbErr) {
    console.error('[Error] Failed to connect to MongoDB Atlas:', dbErr.message);
    process.exit(1);
  }

  const rl = readline.createInterface({ input, output });

  try {
    // 2. Prompt for target account email (or take from CLI arguments if passed)
    let email = process.argv[2];
    if (!email) {
      email = await rl.question('Enter the email address of the existing account to promote: ');
    }

    const normalizedEmail = (email || '').trim().toLowerCase();

    if (!normalizedEmail) {
      console.error('\n[Error] No email address provided. Operation aborted.');
      process.exit(1);
    }

    // 3. Search MongoDB for the existing user account
    const user = await User.findOne({ email: normalizedEmail });

    // 4. If account does not exist, refuse to create one and advise registration
    if (!user) {
      console.log('\n------------------------------------------------------');
      console.error(`[Error] No account found matching "${normalizedEmail}".`);
      console.log('Security rule: The administrator promotion script cannot create new accounts.');
      console.log('Please register normally through the website (via email or Google OAuth) first.');
      console.log('------------------------------------------------------\n');
      process.exit(1);
    }

    // 5. Check if user is already an administrator
    if (user.role === 'admin') {
      console.log('\n------------------------------------------------------');
      console.log(`[Info] Account "${user.name}" (${user.email}) is ALREADY an administrator.`);
      console.log('No modification was necessary.');
      console.log('------------------------------------------------------\n');
      process.exit(0);
    }

    // 6. Display account profile safely (no passwords, hashes, or secrets)
    console.log('\n------------------------------------------------------');
    console.log('Account Found in Database:');
    console.log(`  - Name         : ${user.name}`);
    console.log(`  - Email        : ${user.email}`);
    console.log(`  - Current Role : ${user.role || 'customer'}`);
    console.log(`  - Auth Method  : ${user.googleId ? 'Google OAuth 2.0' : 'Email & Password'}`);
    console.log(`  - Created At   : ${user.createdAt ? user.createdAt.toISOString() : 'N/A'}`);
    console.log('------------------------------------------------------');

    // 7. Request explicit confirmation
    let confirmAnswer = process.argv[3];
    if (!confirmAnswer) {
      confirmAnswer = await rl.question(
        `\nAre you sure you want to promote "${user.name}" (${user.email}) to "admin"? (yes/no): `
      );
    }

    const normalizedConfirm = (confirmAnswer || '').trim().toLowerCase();

    if (normalizedConfirm !== 'yes' && normalizedConfirm !== 'y') {
      console.log('\n[Cancelled] Promotion cancelled by user. No database changes were made.\n');
      process.exit(0);
    }

    // 8. Promote user while preserving all existing credentials and OAuth data
    user.role = 'admin';
    await user.save();

    console.log('\n======================================================');
    console.log(`[SUCCESS] Account "${user.email}" has been successfully promoted to "admin"!`);
    console.log('The user now has administrative privileges to manage products.');
    console.log('Active sessions and tokens will recognize the new role immediately.');
    console.log('======================================================\n');
  } catch (err) {
    console.error('\n[Error] Unexpected failure during promotion:', err.message);
    process.exit(1);
  } finally {
    rl.close();
    await mongoose.connection.close();
  }
}

main();

