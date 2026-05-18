import { request } from "./api";
import type { Category } from "../types";

export function updateUserStage(stageId: string) {
  return request<{ success: boolean }>("/user/stage", {
    method: "PUT",
    body: JSON.stringify({ stageId }),
  });
}

export function updateUserCategories(categoryIds: string[]) {
  return request<{ success: boolean }>("/user/categories", {
    method: "PUT",
    body: JSON.stringify({ categoryIds }),
  });
}

export function fetchUserCategories() {
  return request<{ categories: Category[] }>("/user/categories");
}
