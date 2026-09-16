import { sequelize, User } from '../models';
import { authService } from '../services/auth.service';

const [, , username, password] = process.argv;

async function run(): Promise<void> {
  if (!username || !password) {
    console.error('Использование: npm run set-admin -- <логин> <пароль>');
    process.exit(1);
  }
  await sequelize.authenticate();
  const passwordHash = await authService.hashPassword(password);
  const admin = await User.findOne({ where: { role: 'admin' } });
  if (admin) {
    admin.username = username;
    admin.passwordHash = passwordHash;
    await admin.save();
    console.log(`✅ Админ обновлён: ${username}`);
  } else {
    await User.create({ username, passwordHash, role: 'admin' });
    console.log(`✅ Админ создан: ${username}`);
  }
  await sequelize.close();
}

run().catch((err) => {
  console.error('❌', err);
  process.exit(1);
});
