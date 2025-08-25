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

            // El backend devuelve status directamente en response.data
            if (response.data.status === true) {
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
            
            // Manejar diferentes tipos de errores
            let errorMessage = 'Error de conexión'
            
            if (error.response) {
              // Error de respuesta del servidor
              if (error.response.data?.error?.message) {
                errorMessage = error.response.data.error.message
              } else if (error.response.data?.message) {
                errorMessage = error.response.data.message
              } else if (error.response.status === 401) {
                errorMessage = 'Email o contraseña incorrectos'
              } else if (error.response.status === 404) {
                errorMessage = 'Usuario no encontrado'
              } else if (error.response.status === 500) {
                errorMessage = 'Error interno del servidor'
              }
            } else if (error.request) {
              // Error de conexión
              errorMessage = 'No se pudo conectar con el servidor. Verifica tu conexión a internet.'
            } else {
              // Otros errores
              errorMessage = error.message || 'Error desconocido'
            }
            
            set({
              loading: false,
              isAuthenticated: false,
              user: null,
              token: null,
              error: errorMessage
            })
            throw new Error(errorMessage)
          }
        },

        register: async (userData) => {
          try {
            set({ loading: true, error: null })

            console.log('📝 Intentando registro con:', userData)
            const response = await authService.register(userData)
            console.log('📥 Respuesta completa del backend:', response)
            console.log('📊 Data de la respuesta:', response.data)

            // El backend devuelve status directamente en response.data
            if (response.data.status === true) {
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
            
            // Manejar diferentes tipos de errores
            let errorMessage = 'Error de conexión'
            
            if (error.response) {
              // Error de respuesta del servidor
              if (error.response.data?.error?.message) {
                errorMessage = error.response.data.error.message
              } else if (error.response.data?.message) {
                errorMessage = error.response.data.message
              } else if (error.response.status === 409) {
                errorMessage = 'Este email ya está registrado'
              } else if (error.response.status === 400) {
                errorMessage = 'Datos de entrada inválidos'
              } else if (error.response.status === 500) {
                errorMessage = 'Error interno del servidor'
              }
            } else if (error.request) {
              // Error de conexión
              errorMessage = 'No se pudo conectar con el servidor. Verifica tu conexión a internet.'
            } else {
              // Otros errores
              errorMessage = error.message || 'Error desconocido'
            }
            
            set({
              loading: false,
              isAuthenticated: false,
              user: null,
              token: null,
              error: errorMessage
            })
            throw new Error(errorMessage)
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
