import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { sequelize } from '../config/database';

export class Furniture extends Model<
  InferAttributes<Furniture>,
  InferCreationAttributes<Furniture>
> {
  declare id: CreationOptional<number>;
  declare categoryId: number;
  declare name: string;
  declare description: CreationOptional<string | null>;
  declare quantity: CreationOptional<number>;
  declare size: CreationOptional<string | null>;
  // Flag marking furniture that belongs to management ("Мебель руководства").
  // Flagged items are always listed first within a category.
  declare isManagement: CreationOptional<boolean>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare deletedAt: CreationOptional<Date | null>;
}

Furniture.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'categories', key: 'id' },
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    size: {
      type: DataTypes.STRING(120),
      allowNull: true,
    },
    isManagement: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
    deletedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'furniture',
    modelName: 'Furniture',
    paranoid: true,
    indexes: [
      { fields: ['category_id'] },
      { fields: ['name'] },
      { fields: ['is_management'] },
      { fields: ['created_at'] },
    ],
  }
);
