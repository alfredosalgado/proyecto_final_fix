import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { cartService } from '../services/api'
import { useAuthStore } from './authStore'

const initialState = {
  cart: [],
  loading: false,
  error: null
}

export const useCartStore = create(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // Actions
        loadCart: async () => {
          try {
            set({ loading: true, error: null })

            const response = await cartService.getCart()

            if (response.success) {
              set({
                cart: response.data.products || [],
                loading: false,
                error: null
              })
            } else {
              set({
                error: response.message || 'Error al cargar el carrito',
                loading: false
              })
            }
          } catch (error) {
            set({
              error: error.response?.data?.message || 'Error de conexión',
              loading: false
            })
          }
        },

        addToCart: async (productId, quantity = 1) => {
          try {
            set({ loading: true, error: null })

            const response = await cartService.addToCart({ productId, quantity })

            if (response.success) {
              set({
                cart: response.data.products || [],
                loading: false,
                error: null
              })
              return { success: true }
            } else {
              set({
                error: response.message || 'Error al agregar producto',
                loading: false
              })
              return { success: false, message: response.message }
            }
          } catch (error) {
            const errorMessage = error.response?.data?.message || 'Error de conexión'
            set({ error: errorMessage, loading: false })
            return { success: false, message: errorMessage }
          }
        },

        updateCartItem: async (productId, quantity) => {
          try {
            set({ loading: true, error: null })

            const response = await cartService.updateCartItem({ productId, quantity })

            if (response.success) {
              set({
                cart: response.data.products || [],
                loading: false,
                error: null
              })
              return { success: true }
            } else {
              set({
                error: response.message || 'Error al actualizar producto',
                loading: false
              })
              return { success: false, message: response.message }
            }
          } catch (error) {
            const errorMessage = error.response?.data?.message || 'Error de conexión'
            set({ error: errorMessage, loading: false })
            return { success: false, message: errorMessage }
          }
        },

        removeFromCart: async (productId) => {
          try {
            set({ loading: true, error: null })

            const response = await cartService.removeFromCart(productId)

            if (response.success) {
              set({
                cart: response.data.products || [],
                loading: false,
                error: null
              })
              return { success: true }
            } else {
              set({
                error: response.message || 'Error al eliminar producto',
                loading: false
              })
              return { success: false, message: response.message }
            }
          } catch (error) {
            const errorMessage = error.response?.data?.message || 'Error de conexión'
            set({ error: errorMessage, loading: false })
            return { success: false, message: errorMessage }
          }
        },

        processPurchase: async (purchaseData) => {
          try {
            set({ loading: true, error: null })

            const response = await cartService.processPurchase(purchaseData)

            if (response.success) {
              set({
                cart: [],
                loading: false,
                error: null
              })
              return { success: true, data: response.data }
            } else {
              set({
                error: response.message || 'Error al procesar la compra',
                loading: false
              })
              return { success: false, message: response.message }
            }
          } catch (error) {
            const errorMessage = error.response?.data?.message || 'Error de conexión'
            set({ error: errorMessage, loading: false })
            return { success: false, message: errorMessage }
          }
        },

        clearError: () => {
          set({ error: null })
        },

        clearCart: () => {
          set({ cart: [], loading: false, error: null })
        },

        // Computed values
        get cartTotal () {
          return get().cart.reduce((total, item) => {
            return total + (item.product?.price || 0) * item.quantity
          }, 0)
        },

        get cartItemsCount () {
          return get().cart.reduce((count, item) => {
            return count + item.quantity
          }, 0)
        }
      }),
      {
        name: 'cart-storage',
        partialize: (state) => ({
          cart: state.cart
        })
      }
    ),
    { name: 'CartStore' }
  )
)

// Suscribirse a cambios de autenticación
useAuthStore.subscribe(
  (state) => state.isAuthenticated,
  (isAuthenticated) => {
    if (isAuthenticated) {
      useCartStore.getState().loadCart()
    } else {
      useCartStore.getState().clearCart()
    }
  }
)

// Mantener compatibilidad con useCart
export const useCart = useCartStore

export default useCartStore
