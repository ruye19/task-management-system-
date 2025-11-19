const bcrypt = require('bcrypt');
const readline = require('readline');

/**
 * Utility script to hash a password for direct database insertion
 * Usage: node utils/hashPassword.js
 */
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Enter password to hash: ', async (password) => {
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    console.log('\n✅ Hashed Password:');
    console.log(hashedPassword);
    console.log('\n📝 Use this hashed password when inserting users directly into PostgreSQL');
    rl.close();
  } catch (error) {
    console.error('Error hashing password:', error);
    rl.close();
  }
});

