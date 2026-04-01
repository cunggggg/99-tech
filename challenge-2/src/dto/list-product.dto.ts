export class ListProductDTO {
  name?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  page: number = 1;
  limit: number = 10;
}
