import { sequelize, User, Category, Furniture, FurnitureImage, syncDatabase } from '../models';
import { authService } from '../services/auth.service';
import { env } from '../config/env';

// Категории и типовые предметы мебели (на русском).
const CATEGORIES: {
  name: string;
  description: string;
  items: string[];
}[] = [
  {
    name: 'Офисные кресла',
    description: 'Эргономичные и руководительские кресла для рабочих мест.',
    items: ['Кресло руководителя', 'Офисное кресло', 'Компьютерное кресло', 'Кресло для посетителей', 'Сетчатое кресло'],
  },
  {
    name: 'Письменные столы',
    description: 'Рабочие, угловые и регулируемые столы.',
    items: ['Письменный стол', 'Угловой стол', 'Стол с тумбой', 'Регулируемый стол', 'Компьютерный стол'],
  },
  {
    name: 'Шкафы',
    description: 'Картотечные шкафы и системы хранения.',
    items: ['Шкаф для документов', 'Картотечный шкаф', 'Шкаф-купе', 'Стеллажный шкаф', 'Шкаф с замком'],
  },
  {
    name: 'Диваны',
    description: 'Диваны для приёмных и зон отдыха.',
    items: ['Диван для приёмной', 'Офисный диван', 'Кожаный диван', 'Модульный диван', 'Кресло-диван'],
  },
  {
    name: 'Столы для переговоров',
    description: 'Столы для совещаний, обеденные и приставные.',
    items: ['Стол для переговоров', 'Круглый стол', 'Обеденный стол', 'Приставной стол', 'Журнальный стол'],
  },
  {
    name: 'Стеллажи',
    description: 'Книжные и модульные стеллажи.',
    items: ['Книжный стеллаж', 'Модульный стеллаж', 'Стеллаж для архива', 'Открытый стеллаж', 'Угловой стеллаж'],
  },
];

const SIZES = [
  '120×60×75 см',
  '140×70×75 см',
  '80×80×45 см',
  '160×80×76 см',
  '90×45×200 см',
  '200×90×85 см',
  null, // размер не указан
];

function randomItem<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function seed(reset: boolean): Promise<void> {
  await sequelize.authenticate();
  console.log('✅ Подключение к базе данных установлено');

  await syncDatabase({ force: reset, alter: !reset });
  console.log(reset ? '♻️  Схема пересоздана (force)' : '✅ Схема синхронизирована');

  // Администратор
  const existingAdmin = await User.findOne({ where: { username: env.seed.adminUsername } });
  if (!existingAdmin) {
    const passwordHash = await authService.hashPassword(env.seed.adminPassword);
    await User.create({ username: env.seed.adminUsername, passwordHash });
    console.log(`✅ Администратор создан → ${env.seed.adminUsername} / ${env.seed.adminPassword}`);
  } else {
    console.log('ℹ️  Администратор уже существует, пропуск');
  }

  // Категории и мебель
  const categoryCount = await Category.count();
  if (categoryCount === 0) {
    for (const cat of CATEGORIES) {
      // Mark the last two categories as temporary storage, to demo the feature.
      const isTemporary = CATEGORIES.indexOf(cat) >= CATEGORIES.length - 2;
      const category = await Category.create({
        name: cat.name,
        description: cat.description,
        isTemporary,
      });

      const itemsToCreate = 4 + Math.floor(Math.random() * 5);
      for (let i = 0; i < itemsToCreate; i++) {
        const baseName = cat.items[i % cat.items.length];
        const quantity = Math.floor(Math.random() * 60);
        // Примерно каждый пятый предмет — мебель руководства.
        const isManagement = Math.random() < 0.2;

        const furniture = await Furniture.create({
          categoryId: category.id,
          name: `${baseName} «${String.fromCharCode(65 + i)}»`,
          description: `Качественная мебель категории «${cat.name.toLowerCase()}» для профессиональной среды.`,
          quantity,
          size: randomItem(SIZES),
          isManagement,
        });

        // Ссылки на изображения-заглушки (файлов может не быть — UI покажет запасной вариант).
        await FurnitureImage.bulkCreate([
          { furnitureId: furniture.id, image: `sample-${(i % 6) + 1}.jpg`, sortOrder: 0 },
        ]);
      }
    }
    console.log('✅ Демо-мебель добавлена');
  } else {
    console.log('ℹ️  Категории уже существуют, пропуск наполнения');
  }

  console.log('🎉 Наполнение завершено');
  await sequelize.close();
}

const reset = process.argv.includes('--reset');
seed(reset)
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Ошибка наполнения:', err);
    process.exit(1);
  });
