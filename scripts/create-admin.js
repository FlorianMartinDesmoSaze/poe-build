import bcrypt from 'bcryptjs';

// Generate password hash for admin user
const password = 'admin123'; // Change this in production!
const saltRounds = 10;

bcrypt.hash(password, saltRounds, (err, hash) => {
  if (err) {
    console.error('Error generating hash:', err);
    return;
  }
  
  console.log('Password hash for admin user:');
  console.log(hash);
  console.log('\nUpdate the migration file with this hash.');
  console.log('Email: admin@desmosaze.com');
  console.log('Password:', password);
});
