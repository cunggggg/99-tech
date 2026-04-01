export interface IProduct {
  id: number;
  name: string;
  description: string | null;
  price: number;
  category: string;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProductRepository {
  findAll(filters: IProductFilters): Promise<{ rows: IProduct[]; count: number }>;
  findById(id: number): Promise<IProduct | null>;
  create(data: ICreateProductDTO): Promise<IProduct>;
  update(id: number, data: IUpdateProductDTO): Promise<IProduct | null>;
  delete(id: number): Promise<boolean>;
}

export interface IProductFilters {
  name?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  page: number;
  limit: number;
}

export interface ICreateProductDTO {
  name: string;
  description?: string;
  price: number;
  category: string;
  stock?: number;
}

export interface IUpdateProductDTO {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  stock?: number;
}

export interface IPaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
