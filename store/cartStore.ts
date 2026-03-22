import { create } from "zustand";
import { CartItem } from "@/types";

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  isLoading: boolean;
  setItems: (items: CartItem[]) => void;
  setLoading: (loading: boolean) => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  fetchCart: () => Promise<void>;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  clearCartLocal: () => void;
}

// Helper para pegar o usuário logado
async function getUser() {
  const { createClient } = await import("@/lib/supabase/client");
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  isOpen: false,
  isLoading: false,

  setItems: (items) => set({ items }),
  setLoading: (isLoading) => set({ isLoading }),
  toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
  clearCartLocal: () => set({ items: [] }),

  getTotalItems: () => get().items.reduce((total, item) => total + item.quantity, 0),
  getTotalPrice: () => get().items.reduce((total, item) => total + Number(item.product.price) * item.quantity, 0),

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const user = await getUser();
      if (!user) { set({ items: [] }); return; }

      const res = await fetch(`/api/cart?userEmail=${user.email}`);
      if (res.ok) {
        const data = await res.json();
        set({ items: data.items || [] });
      }
    } catch (error) {
      console.error("Erro ao carregar carrinho:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  addItem: async (productId, quantity = 1) => {
    set({ isLoading: true });
    try {
      const user = await getUser();
      if (!user) return;

      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          quantity,
          userId: user.id,
          userEmail: user.email,
          userName: user.user_metadata?.name,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        set({ items: data.items || [], isOpen: true });
      }
    } catch (error) {
      console.error("Erro ao adicionar ao carrinho:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  removeItem: async (itemId) => {
  set({ isLoading: true });
  try {
    const user = await getUser();
    if (!user) return;

    const res = await fetch("/api/cart", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, userEmail: user.email }),
    });
    if (res.ok) {
      const data = await res.json();
      set({ items: data.items || [] });
    }
  } catch (error) {
    console.error("Erro ao remover item:", error);
  } finally {
    set({ isLoading: false });
  }
},

updateQuantity: async (itemId, quantity) => {
  if (quantity <= 0) return get().removeItem(itemId);
  set({ isLoading: true });
  try {
    const user = await getUser();
    if (!user) return;

    const res = await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, quantity, userEmail: user.email }),
    });
    if (res.ok) {
      const data = await res.json();
      set({ items: data.items || [] });
    }
  } catch (error) {
    console.error("Erro ao atualizar quantidade:", error);
  } finally {
    set({ isLoading: false });
  }
},
}));