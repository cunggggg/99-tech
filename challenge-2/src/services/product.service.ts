import { ProductRepository } from '../repositories/product.repository';
import {
  IProduct,
  IProductFilters,
  ICreateProductDTO,
  IUpdateProductDTO,
  IPaginatedResponse,
} from '../interfaces/product.interface';
import { createError } from '../middlewares/error.middleware';

export class ProductService {
  private readonly productRepository: ProductRepository;

  constructor() {
    this.productRepository = new ProductRepository();
  }

  async listProducts(filters: IProductFilters): Promise<IPaginatedResponse<IProduct>> {
    const { rows, count } = await this.productRepository.findAll(filters);
    const totalPages = Math.ceil(count / filters.limit);

    return {
      data: rows,
      pagination: {
        total: count,
        page: filters.page,
        limit: filters.limit,
        totalPages,
      },
    };
  }

  async getProductById(id: number): Promise<IProduct> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw createError(`Product with id ${id} not found`, 404);
    }
    return product;
  }

  async createProduct(data: ICreateProductDTO): Promise<IProduct> {
    return this.productRepository.create(data);
  }

  async updateProduct(id: number, data: IUpdateProductDTO): Promise<IProduct> {
    const product = await this.productRepository.update(id, data);
    if (!product) {
      throw createError(`Product with id ${id} not found`, 404);
    }
    return product;
  }

  async deleteProduct(id: number): Promise<void> {
    const deleted = await this.productRepository.delete(id);
    if (!deleted) {
      throw createError(`Product with id ${id} not found`, 404);
    }
  }
}
