const bcrypt = require('bcrypt');
const readline = require('readline');

/**
 * Utility script to test if a password matches a bcrypt hash
 * Usage: node utils/testPassword.js
 * 
 * This helps verify if the password you're using matches the hash in the database
 */
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Enter the password to test: ', async (password) => {
  rl.question('Enter the bcrypt hash from database: ', async (hash) => {
    try {
      const isMatch = await bcrypt.compare(password, hash);
      if (isMatch) {
        console.log('\n✅ Password matches the hash!');
      } else {
        console.log('\n❌ Password does NOT match the hash.');
        console.log('   Make sure you\'re using the correct password.');
      }
    } catch (error) {
      console.error('\n❌ Error comparing password:', error.message);
      console.log('   The hash might be invalid or malformed.');
    }
    rl.close();
  });
});

