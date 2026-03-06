import { create } from "zustand";
import type {
  Product,
  CreateProductInput,
  UpdateProductInput,
} from "@/types";
import { productApi } from "@/lib/api";

interface ProductState {
  products: Product[];
  isLoading: boolean;
  error: string | null;
}

interface ProductActions {
  fetchProducts: () => Promise<void>;
  searchProducts: (query: string) => Promise<void>;
  addProduct: (data: CreateProductInput) => Promise<void>;
  updateProduct: (id: number, data: UpdateProductInput) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
  clearError: () => void;
  reset: () => void;
}

const initialState: ProductState = {
  products: [],
  isLoading: false,
  error: null,
};

function getErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

type StoreSet = (
  partial:
    | Partial<ProductState>
    | ((state: ProductState) => Partial<ProductState>),
) => void;

async function withLoading(
  set: StoreSet,
  fallbackMsg: string,
  action: () => Promise<void>,
): Promise<void> {
  set({ isLoading: true, error: null });
  try {
    await action();
  } catch (err) {
    set({ error: getErrorMessage(err, fallbackMsg), isLoading: false });
  }
}

async function withOptimistic(
  set: StoreSet,
  previous: Product[],
  fallbackMsg: string,
  action: () => Promise<void>,
): Promise<void> {
  try {
    await action();
  } catch (err) {
    set({ products: previous, error: getErrorMessage(err, fallbackMsg) });
  }
}

export const useProductStore = create<ProductState & ProductActions>()(
  (set, get) => ({
    ...initialState,

    fetchProducts: () =>
      withLoading(set, "Failed to fetch products", async () => {
        const response = await productApi.getAll();
        set({ products: response.products, isLoading: false });
      }),

    searchProducts: (query) =>
      withLoading(set, "Failed to search products", async () => {
        const response = await productApi.search(query);
        set({ products: response.products, isLoading: false });
      }),

    addProduct: (data) =>
      withLoading(set, "Failed to create product", async () => {
        const newProduct = await productApi.create(data);
        set((state) => ({
          products: [...state.products, newProduct],
          isLoading: false,
        }));
      }),

    updateProduct: async (id, data) => {
      const previous = get().products;
      set((state) => ({
        products: state.products.map((p) =>
          p.id === id ? { ...p, ...data } : p,
        ),
        error: null,
      }));
      await withOptimistic(set, previous, "Failed to update product", async () => {
        const updated = await productApi.update(id, data);
        set((state) => ({
          products: state.products.map((p) => (p.id === id ? updated : p)),
        }));
      });
    },

    deleteProduct: async (id) => {
      const previous = get().products;
      set((state) => ({
        products: state.products.filter((p) => p.id !== id),
        error: null,
      }));
      await withOptimistic(set, previous, "Failed to delete product", async () => {
        await productApi.delete(id);
      });
    },

    clearError: () => set({ error: null }),
    reset: () => set(initialState),
  }),
);
