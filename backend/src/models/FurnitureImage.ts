import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { sequelize } from '../config/database';

export class FurnitureImage extends Model<
  InferAttributes<FurnitureImage>,
  InferCreationAttributes<FurnitureImage>
> {
  declare id: CreationOptional<number>;
  declare furnitureId: number;
  declare image: string;
  declare sortOrder: CreationOptional<number>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

FurnitureImage.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    furnitureId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'furniture', key: 'id' },
      onDelete: 'CASCADE',
    },
    image: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: 'furniture_images',
    modelName: 'FurnitureImage',
    indexes: [{ fields: ['furniture_id'] }, { fields: ['sort_order'] }],
  }
);
