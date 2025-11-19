const DBConnection = require('../db/dbConfig');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
dotenv.config();

/**
 * Quick script to set admin password to 'admin1234'
 * Usage: node utils/setAdminPassword.js
 */

async function setAdminPassword() {
  try {
    const email = 'admin@taskmanager.com';
    const newPassword = 'admin1234';

    // Check if user exists
    const { rows: user } = await DBConnection.query(
      'SELECT id, email FROM users WHERE email = $1',
      [email]
    );

    if (user.length === 0) {
      console.error(`❌ User with email "${email}" not found`);
      console.log('\n💡 You can either:');
      console.log('   1. Use the correct email: admin@taskmanager.com');
      console.log('   2. Or create a new admin user with email admin@gmail.com');
      process.exit(1);
    }

    // Hash the password
    console.log('🔐 Hashing password...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update the password
    await DBConnection.query(
      'UPDATE users SET password = $1 WHERE email = $2',
      [hashedPassword, email]
    );

    console.log(`\n✅ Password updated successfully!`);
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${newPassword}`);
    console.log(`\n📝 You can now login with:`);
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${newPassword}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating password:', error);
    process.exit(1);
  }
}

setAdminPassword();

