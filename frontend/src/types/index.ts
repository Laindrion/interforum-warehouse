export interface Category {
   id: number;
   name: string;
   description: string | null;
   image: string | null;
   furnitureCount: number;
   createdAt: string;
   updatedAt: string;
}

export interface CategoryOption {
   id: number;
   name: string;
}

export interface FurnitureImage {
   id: number;
   url: string | null;
   sortOrder: number;
}

export interface Furniture {
   id: number;
   name: string;
   description: string | null;
   quantity: number;
   size: string | null;
   isManagement: boolean;
   categoryId: number;
   category: { id: number; name: string } | null;
   images: FurnitureImage[];
   createdAt: string;
   updatedAt: string;
}

export interface Pagination {
   page: number;
   limit: number;
   total: number;
   totalPages: number;
   hasNext: boolean;
   hasPrev: boolean;
}

export interface Paginated<T> {
   data: T[];
   pagination: Pagination;
}

export interface FurnitureListSummary {
   totalPositions: number;
   totalUnits: number;
}

export interface FurnitureListResponse extends Paginated<Furniture> {
   summary: FurnitureListSummary;
}

export interface DashboardStats {
   totalCategories: number;
   totalFurniture: number;
   totalUnits: number;
   managementCount: number;
   categoryBreakdown: {
      id: number;
      name: string;
      furnitureCount: number;
      totalQuantity: number;
   }[];
}

export interface AuthUser {
   id: number;
   username: string;
   role: 'admin' | 'guest';
}

export interface AuditEntry {
   id: number;
   userId: number | null;
   username: string | null;
   action: 'create' | 'update' | 'delete';
   entity: 'category' | 'furniture';
   entityId: number | null;
   metadata: Record<string, unknown> | null;
   createdAt: string;
}

export type ExportFormat = 'xlsx' | 'docx' | 'pdf';

export interface FurnitureFilters {
   search?: string;
   categoryId?: number;
   /** true = only management furniture, false = only non-management. */
   isManagement?: boolean;
   /** Explicit selections used by the export picker. */
   ids?: number[];
   categoryIds?: number[];
   sortBy?: 'name' | 'quantity' | 'createdAt';
   sortDir?: 'asc' | 'desc';
   page?: number;
   limit?: number;
}
