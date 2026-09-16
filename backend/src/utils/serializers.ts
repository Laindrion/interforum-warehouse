import { Furniture } from '../models/Furniture';
import { FurnitureImage } from '../models/FurnitureImage';
import { Category } from '../models/Category';
import { storage } from './storage';
import type { CategoryWithCount } from '../repositories/category.repository';

export function serializeCategory(category: CategoryWithCount) {
  return {
    id: category.id,
    name: category.name,
    description: category.description ?? null,
    image: storage.publicUrl(category.image),
    isTemporary: category.isTemporary ?? false,
    furnitureCount: category.furnitureCount ?? 0,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}

function serializeImage(img: FurnitureImage) {
  return {
    id: img.id,
    url: storage.publicUrl(img.image),
    sortOrder: img.sortOrder,
  };
}

export function serializeFurniture(furniture: Furniture) {
  const json = furniture.toJSON() as Furniture & {
    category?: Category;
    images?: FurnitureImage[];
  };

  const images = (furniture.get('images') as FurnitureImage[] | undefined) ?? [];
  const category = furniture.get('category') as Category | undefined;

  return {
    id: json.id,
    name: json.name,
    description: json.description ?? null,
    quantity: json.quantity,
    size: json.size ?? null,
    isManagement: json.isManagement ?? false,
    categoryId: json.categoryId,
    category: category ? { id: category.id, name: category.name } : null,
    images: images
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(serializeImage),
    createdAt: json.createdAt,
    updatedAt: json.updatedAt,
  };
}
