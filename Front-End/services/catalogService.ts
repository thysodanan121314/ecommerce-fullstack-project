import { apiRequest } from "@/services/api";
import type { ApiResponse, Category, Product } from "@/types/store";

export async function getProducts() {
  const result = await apiRequest<ApiResponse<Product[]>>("/api/catalog/products");
  return result.data;
}

export async function getProduct(id: string) {
  const result = await apiRequest<ApiResponse<Product>>(`/api/catalog/products/${encodeURIComponent(id)}`);
  return result.data;
}

export async function getCategories() {
  const result = await apiRequest<ApiResponse<Category[]>>("/api/catalog/categories");
  return result.data;
}
