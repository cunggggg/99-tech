import { Request, Response, NextFunction } from 'express';
import { ProductService } from '../services/product.service';
import { IProductFilters, ICreateProductDTO, IUpdateProductDTO } from '../interfaces/product.interface';

export class ProductController {
  private readonly productService: ProductService;

  constructor() {
    this.productService = new ProductService();
  }

  listProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters: IProductFilters = {
        name: req.query.name as string | undefined,
        category: req.query.category as string | undefined,
        minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 10,
      };

      const result = await this.productService.listProducts(filters);
      res.status(200).json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  };

  getProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Number(req.params.id);
      const product = await this.productService.getProductById(id);
      res.status(200).json({ success: true, data: product });
    } catch (err) {
      next(err);
    }
  };

  createProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data: ICreateProductDTO = req.body;
      const product = await this.productService.createProduct(data);
      res.status(201).json({ success: true, data: product, message: 'Product created successfully' });
    } catch (err) {
      next(err);
    }
  };

  updateProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Number(req.params.id);
      const data: IUpdateProductDTO = req.body;
      const product = await this.productService.updateProduct(id, data);
      res.status(200).json({ success: true, data: product, message: 'Product updated successfully' });
    } catch (err) {
      next(err);
    }
  };

  deleteProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Number(req.params.id);
      await this.productService.deleteProduct(id);
      res.status(200).json({ success: true, message: 'Product deleted successfully' });
    } catch (err) {
      next(err);
    }
  };
}
