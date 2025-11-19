const DBConnection = require('../db/dbConfig');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
dotenv.config();

/**
 * Script to create an admin user with admin@gmail.com
 * Usage: node utils/createAdminUser.js
 */

async function createAdminUser() {
  try {
    const name = 'Admin User';
    const email = 'admin@gmail.com';
    const password = 'admin1234';
    const role = 'admin';

    // Check if user already exists
    const { rows: existingUser } = await DBConnection.query(
      'SELECT id, email FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.length > 0) {
      console.log(`ℹ️  User with email "${email}" already exists.`);
      console.log('   Updating password instead...');
      
      // Hash and update password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      await DBConnection.query(
        'UPDATE users SET password = $1, role = $2 WHERE email = $3',
        [hashedPassword, role, email]
      );
      
      console.log(`\n✅ Password updated for existing user!`);
    } else {
      // Hash password
      console.log('🔐 Creating new admin user...');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Insert user (try with username column, fallback if it doesn't exist)
      try {
        await DBConnection.query(
          "INSERT INTO users (name, username, email, password, role) VALUES ($1, $2, $3, $4, $5)",
          [name, name, email, hashedPassword, role]
        );
      } catch (error) {
        // If username column doesn't exist, try without it
        if (error.message.includes('column "username"')) {
          await DBConnection.query(
            "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)",
            [name, email, hashedPassword, role]
          );
        } else {
          throw error;
        }
      }

      console.log(`\n✅ Admin user created successfully!`);
    }

    console.log(`\n📝 Login credentials:`);
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    console.log(`   Role: ${role}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating/updating admin user:', error);
    process.exit(1);
  }
}

createAdminUser();

