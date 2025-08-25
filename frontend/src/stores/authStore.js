/* global localStorage */
import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { authService } from '../services/api'

const initialState = {
  isAuthenticated: false,
  user: null,
  token: null,
  loading: false,
  error: null
}

export const useAuthStore = create(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // Actions
        login: async (mail, password) => {
          try {
            set({ loading: true, error: null })

            console.log('🔐 Intentando login con:', { mail, password })
            const response = await authService.login({ mail, password })
            console.log('📥 Respuesta completa del backend:', response)
            console.log('📊 Data de la respuesta:', response.data)

            if (response.data.status) {
              console.log('✅ Login exitoso, datos recibidos:', response.data.data)
              const { token, user } = response.data.data

              // Guardar en localStorage
              localStorage.setItem('token', token)
              localStorage.setItem('user', JSON.stringify(user))

              set({
                loading: false,
                isAuthenticated: true,
                user,
                token,
                error: null
              })

              console.log('✅ Estado actualizado correctamente')
              return { success: true }
            } else {
              console.log('❌ Login falló, error del backend:', response.data.error)
              const errorMessage = response.data.error?.message || 'Error al iniciar sesión'
              set({
                loading: false,
                isAuthenticated: false,
                user: null,
                token: null,
                error: errorMessage
              })
              throw new Error(errorMessage)
            }
          } catch (error) {
            console.log('💥 Error en catch:', error)
            console.log('💥 Error response:', error.response)
            const errorMessage = error.response?.data?.error?.message || error.message || 'Error de conexión'
            set({
              loading: false,
              isAuthenticated: false,
              user: null,
              token: null,
              error: errorMessage
            })
            throw error
          }
        },

        register: async (userData) => {
          try {
            set({ loading: true, error: null })

            console.log('📝 Intentando registro con:', userData)
            const response = await authService.register(userData)
            console.log('📥 Respuesta completa del backend:', response)
            console.log('📊 Data de la respuesta:', response.data)

            if (response.data.status) {
              console.log('✅ Registro exitoso, datos recibidos:', response.data.data)
              const { token, user } = response.data.data

              // Guardar en localStorage
              localStorage.setItem('token', token)
              localStorage.setItem('user', JSON.stringify(user))

              set({
                loading: false,
                isAuthenticated: true,
                user,
                token,
                error: null
              })

              console.log('✅ Estado actualizado correctamente')
              return { success: true }
            } else {
              console.log('❌ Registro falló, error del backend:', response.data.error)
              const errorMessage = response.data.error?.message || 'Error al registrarse'
              set({
                loading: false,
                isAuthenticated: false,
                user: null,
                token: null,
                error: errorMessage
              })
              throw new Error(errorMessage)
            }
          } catch (error) {
            console.log('💥 Error en catch:', error)
            console.log('💥 Error response:', error.response)
            const errorMessage = error.response?.data?.error?.message || error.message || 'Error de conexión'
            set({
              loading: false,
              isAuthenticated: false,
              user: null,
              token: null,
              error: errorMessage
            })
            throw error
          }
        },

        logout: () => {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          set({
            isAuthenticated: false,
            user: null,
            token: null,
            error: null
          })
        },

        clearError: () => {
          set({ error: null })
        },

        // Inicializar desde localStorage
        initializeAuth: () => {
          const token = localStorage.getItem('token')
          const user = localStorage.getItem('user')

          if (token && user) {
            try {
              const parsedUser = JSON.parse(user)
              set({
                isAuthenticated: true,
                user: parsedUser,
                token
              })
            } catch (error) {
              // Si hay error al parsear, limpiar localStorage
              localStorage.removeItem('token')
              localStorage.removeItem('user')
            }
          }
        }
      }),
      {
        name: 'auth-storage',
        partialize: (state) => ({
          isAuthenticated: state.isAuthenticated,
          user: state.user,
          token: state.token
        })
      }
    ),
    { name: 'AuthStore' }
  )
)

// Inicializar auth al cargar
useAuthStore.getState().initializeAuth()

// Mantener compatibilidad con useAuth
export const useAuth = useAuthStore

export default useAuthStore
