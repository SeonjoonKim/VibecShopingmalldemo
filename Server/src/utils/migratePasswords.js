const User = require('../models/User');
const { hashPassword, isPasswordHashed } = require('./password');

const migratePlainPasswords = async () => {
  const users = await User.find({ password: { $exists: true, $ne: '' } });
  let migratedCount = 0;

  for (const user of users) {
    if (isPasswordHashed(user.password)) {
      continue;
    }

    user.password = await hashPassword(user.password);
    await user.save();
    migratedCount += 1;
  }

  if (migratedCount > 0) {
    console.log(`Migrated ${migratedCount} plain password(s) to bcrypt hash`);
  }
};

module.exports = migratePlainPasswords;
