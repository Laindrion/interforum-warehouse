import { sequelize } from '../config/database';
import { User } from './User';
import { Category } from './Category';
import { Furniture } from './Furniture';
import { FurnitureImage } from './FurnitureImage';
import { AuditLog } from './AuditLog';

// Associations
Category.hasMany(Furniture, { foreignKey: 'categoryId', as: 'furniture' });
Furniture.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

Furniture.hasMany(FurnitureImage, {
  foreignKey: 'furnitureId',
  as: 'images',
  onDelete: 'CASCADE',
});
FurnitureImage.belongsTo(Furniture, { foreignKey: 'furnitureId', as: 'furniture' });

export { sequelize, User, Category, Furniture, FurnitureImage, AuditLog };

export async function syncDatabase(options: { alter?: boolean; force?: boolean } = {}): Promise<void> {
  await sequelize.sync(options);
}
