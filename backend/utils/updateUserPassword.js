const DBConnection = require('../db/dbConfig');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
dotenv.config();

/**
 * Utility script to update a user's password in the database
 * Usage: node utils/updateUserPassword.js
 * 
 * This is useful when you've inserted a user directly into PostgreSQL
 * with a plain text password and need to hash it.
 */

const readline = require('readline');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function updatePassword() {
  try {
    rl.question('Enter user email: ', async (email) => {
      rl.question('Enter new password: ', async (password) => {
        try {
          // Check if user exists
          const { rows: user } = await DBConnection.query(
            'SELECT id, email FROM users WHERE email = $1',
            [email]
          );

          if (user.length === 0) {
            console.error(`❌ User with email "${email}" not found`);
            rl.close();
            process.exit(1);
          }

          // Hash the password
          const salt = await bcrypt.genSalt(10);
          const hashedPassword = await bcrypt.hash(password, salt);

          // Update the password
          await DBConnection.query(
            'UPDATE users SET password = $1 WHERE email = $2',
            [hashedPassword, email]
          );

          console.log(`\n✅ Password updated successfully for user: ${email}`);
          console.log(`   User ID: ${user[0].id}`);
          rl.close();
          process.exit(0);
        } catch (error) {
          console.error('Error updating password:', error);
          rl.close();
          process.exit(1);
        }
      });
    });
  } catch (error) {
    console.error('Error:', error);
    rl.close();
    process.exit(1);
  }
}

updatePassword();

