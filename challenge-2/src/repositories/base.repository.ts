export interface IBaseRepository<T, CreateDTO, UpdateDTO, Filters> {
  findAll(filters: Filters): Promise<{ rows: T[]; count: number }>;
  findById(id: number): Promise<T | null>;
  create(data: CreateDTO): Promise<T>;
  update(id: number, data: UpdateDTO): Promise<T | null>;
  delete(id: number): Promise<boolean>;
}
