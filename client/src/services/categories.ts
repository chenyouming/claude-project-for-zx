import { request } from "./api";
import type { Category, Stage } from "../types";

export function fetchCategories() {
  return request<{ categories: Category[] }>("/categories");
}

export function fetchStages() {
  return request<{ stages: Stage[] }>("/stages");
}
