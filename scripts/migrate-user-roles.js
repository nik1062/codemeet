const path = require('path');
const serverDir = path.resolve(__dirname, '../server');
const mongoose = require(path.join(serverDir, 'node_modules/mongoose'));
const dotenv = require(path.join(serverDir, 'node_modules/dotenv'));

dotenv.config({ path: path.resolve(__dirname, '../server/.env') });

const User = require('../server/models/User');

async function migrateUserRoles(customUri, options = {}) {
  const shouldManageConnection = mongoose.connection.readyState === 0;
  if (shouldManageConnection) {
    const mongoUri = customUri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/codemeet_ai';
    console.log('Connecting to database for role migration...');
    await mongoose.connect(mongoUri);
  }

  try {
    const validRoles = ['interviewer', 'candidate', 'super_admin'];
    const usersNeedingMigration = await User.find({
      $or: [
        { role: { $exists: false } },
        { role: null },
        { role: { $nin: validRoles } }
      ]
    });

    console.log(`Found ${usersNeedingMigration.length} users requiring role migration.`);

    let updatedCount = 0;
    for (const user of usersNeedingMigration) {
      let assignedRole = 'candidate';
      if (user.email === 'interviewer@codemeet.ai') {
        assignedRole = 'interviewer';
      } else if (user.email === 'admin@codemeet.ai') {
        assignedRole = 'super_admin';
      }

      user.role = assignedRole;
      await user.save();
      updatedCount++;
    }

    console.log(`Successfully migrated ${updatedCount} users to valid roles.`);
    return { totalChecked: usersNeedingMigration.length, updatedCount };
  } finally {
    if (shouldManageConnection && !options.keepAlive) {
      await mongoose.disconnect();
      console.log('Migration complete. Disconnected from database.');
    }
  }
}

if (require.main === module) {
  migrateUserRoles()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Migration failed:', err);
      process.exit(1);
    });
}

module.exports = { migrateUserRoles };
