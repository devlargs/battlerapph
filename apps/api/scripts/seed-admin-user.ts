/**
 * Upserts a local dev superadmin (idempotent).
 * Run: yarn seed:admin
 */
import 'dotenv/config';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { generatePrefixedId } from 'largs-utils';
import { PREFIXES } from '../src/constants/prefixes';

const ADMIN = {
  emailAddress: 'admin@gmail.com',
  password: 'AileStrik3!',
  firstName: 'Admin',
  lastName: 'User',
  username: 'admin',
  role: 'superadmin',
};

async function main() {
  const uri = process.env.MONGO_CONNECTION_URI;
  if (!uri) {
    throw new Error('MONGO_CONNECTION_URI is not set');
  }

  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS ?? '10', 10);
  const hashedPassword = await bcrypt.hash(ADMIN.password, saltRounds);

  await mongoose.connect(uri);
  const db = mongoose.connection.db!;
  const users = db.collection('users');

  const existing = await users.findOne({ emailAddress: ADMIN.emailAddress });

  if (existing) {
    await users.updateOne(
      { _id: existing._id },
      {
        $set: {
          password: hashedPassword,
          role: ADMIN.role,
          firstName: ADMIN.firstName,
          lastName: ADMIN.lastName,
          username: ADMIN.username,
          signedInVia: 'DEFAULT',
          emailVerified: true,
          updatedAt: new Date(),
        },
      },
    );
    console.log(`Updated existing user: ${ADMIN.emailAddress} (${existing._id})`);
  } else {
    const _id = generatePrefixedId(PREFIXES.user);
    const now = new Date();
    await users.insertOne({
      _id: _id as unknown as mongoose.Types.ObjectId,
      emailAddress: ADMIN.emailAddress,
      password: hashedPassword,
      firstName: ADMIN.firstName,
      lastName: ADMIN.lastName,
      username: ADMIN.username,
      role: ADMIN.role,
      signedInVia: 'DEFAULT',
      emailVerified: true,
      image: '',
      imageBlurHash: '',
      ipAddress: '',
      createdBy: _id,
      updatedBy: null,
      createdAt: now,
      updatedAt: now,
    });
    console.log(`Created user: ${ADMIN.emailAddress} (${_id})`);
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
