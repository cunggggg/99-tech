import { Op, WhereOptions } from 'sequelize';
import Product from '../models/product.model';
import {
  IProduct,
  IProductFilters,
  ICreateProductDTO,
  IUpdateProductDTO,
  IProductRepository,
} from '../interfaces/product.interface';
import { IBaseRepository } from './base.repository';

export class ProductRepository
  implements IBaseRepository<IProduct, ICreateProductDTO, IUpdateProductDTO, IProductFilters>, IProductRepository
{
  async findAll(filters: IProductFilters): Promise<{ rows: IProduct[]; count: number }> {
    const { name, category, minPrice, maxPrice, page, limit } = filters;
    const offset = (page - 1) * limit;

    const where: WhereOptions = {};

    if (name) {
      where.name = { [Op.iLike]: `%${name}%` };
    }
    if (category) {
      where.category = { [Op.iLike]: `%${category}%` };
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) {
        (where.price as Record<symbol, number>)[Op.gte] = minPrice;
      }
      if (maxPrice !== undefined) {
        (where.price as Record<symbol, number>)[Op.lte] = maxPrice;
      }
    }

    const { rows, count } = await Product.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return { rows: rows.map((r) => r.toJSON() as IProduct), count };
  }

  async findById(id: number): Promise<IProduct | null> {
    const product = await Product.findByPk(id);
    return product ? (product.toJSON() as IProduct) : null;
  }

  async create(data: ICreateProductDTO): Promise<IProduct> {
    const product = await Product.create({
      name: data.name,
      description: data.description ?? null,
      price: data.price,
      category: data.category,
      stock: data.stock ?? 0,
    } as IProduct);
    return product.toJSON() as IProduct;
  }

  async update(id: number, data: IUpdateProductDTO): Promise<IProduct | null> {
    const product = await Product.findByPk(id);
    if (!product) return null;

    await product.update(data);
    return product.toJSON() as IProduct;
  }

  async delete(id: number): Promise<boolean> {
    const deleted = await Product.destroy({ where: { id } });
    return deleted > 0;
  }
}
