import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { School, User, Bus, Route, Student, ParentStudent } from '../src/models/index.js';
import { signQrToken } from '../src/utils/qr.js';

async function seed() {
  await connectDB();

  console.log('Clearing existing data…');
  await Promise.all([
    School.deleteMany({}),
    User.deleteMany({}),
    Bus.deleteMany({}),
    Route.deleteMany({}),
    Student.deleteMany({}),
    ParentStudent.deleteMany({}),
  ]);

  console.log('Creating school…');
  const school = await School.create({
    name: 'Greenwood Public School',
    code: 'GWPS',
    city: 'Hyderabad',
  });

  const passwordHash = await bcrypt.hash('password123', 10);

  const admin = await User.create({
    name: 'vikram',
    email: 'vikramdbs9097@gmail.com',
    passwordHash,
    role: 'SCHOOL_ADMIN',
    schoolId: school._id,
  });

  const driver = await User.create({
    name: 'Ramesh Kumar',
    email: 'driver@gwps.com',
    passwordHash,
    phone: '9000000001',
    role: 'DRIVER',
    schoolId: school._id,
  });

  const parent = await User.create({
    name: 'Anita Verma',
    email: 'parent@gwps.com',
    passwordHash,
    phone: '9000000002',
    role: 'PARENT',
    schoolId: school._id,
  });

  const route = await Route.create({
    schoolId: school._id,
    name: 'Route A',
    stops: [
      { name: 'Green Park', location: { type: 'Point', coordinates: [78.48, 17.41] }, order: 1 },
      { name: 'School Gate', location: { type: 'Point', coordinates: [78.50, 17.42] }, order: 2 },
    ],
  });

  const bus = await Bus.create({
    schoolId: school._id,
    number: 'BUS-12',
    capacity: 40,
    driverId: driver._id,
    routeId: route._id,
  });

  const student = await Student.create({
    schoolId: school._id,
    name: 'Aarav Verma',
    grade: '4-B',
    busId: bus._id,
    routeId: route._id,
    parentIds: [parent._id],
    qrToken: signQrToken('seed-student-1'),
  });

  await ParentStudent.create({
    parentId: parent._id,
    studentId: student._id,
    relation: 'MOTHER',
  });

  console.log('\n✅ Seed complete');
  console.log('  Admin   → vikramdbs9097@gmail.com / password123');
  console.log('  Driver  → driver@gwps.com / password123');
  console.log('  Parent  → parent@gwps.com / password123');
  console.log(`  School code: ${school.code}`);
  console.log(`  Student QR token: ${student.qrToken}\n`);

  await disconnectDB();
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});