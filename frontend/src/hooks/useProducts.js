import { useState, useEffect, useCallback } from 'react'
import { productService } from '../services/api'

/**
 * Hook personalizado para manejar productos
 */
export const useProducts = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const loadProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await productService.getAll()

      if (response.data.success) {
        setProducts(response.data.data.products)
      } else {
        setError(response.data.message || 'Error al cargar productos')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  const getProductById = useCallback(async (id) => {
    try {
      setLoading(true)
      setError(null)
      const response = await productService.getById(id)

      if (response.data.success) {
        return {
          success: true,
          data: response.data.data.product
        }
      } else {
        setError(response.data.message || 'Error al cargar producto')
        return {
          success: false,
          message: response.data.message || 'Error al cargar producto'
        }
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Error de conexión'
      setError(errorMessage)
      return {
        success: false,
        message: errorMessage
      }
    } finally {
      setLoading(false)
    }
  }, [])

  const createProduct = async (productData) => {
    try {
      setLoading(true)
      setError(null)
      const response = await productService.create(productData)

      if (response.data.success) {
        await loadProducts() // Recargar lista
        return { success: true, data: response.data.data }
      } else {
        setError(response.data.message || 'Error al crear producto')
        return { success: false, message: response.data.message }
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Error de conexión'
      setError(errorMessage)
      return { success: false, message: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  const updateProduct = async (id, productData) => {
    try {
      setLoading(true)
      setError(null)
      const response = await productService.update(id, productData)

      if (response.data.success) {
        await loadProducts() // Recargar lista
        return { success: true, data: response.data.data }
      } else {
        setError(response.data.message || 'Error al actualizar producto')
        return { success: false, message: response.data.message }
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Error de conexión'
      setError(errorMessage)
      return { success: false, message: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  const deleteProduct = async (id) => {
    try {
      setLoading(true)
      setError(null)
      const response = await productService.delete(id)

      if (response.data.success) {
        await loadProducts() // Recargar lista
        return { success: true }
      } else {
        setError(response.data.message || 'Error al eliminar producto')
        return { success: false, message: response.data.message }
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Error de conexión'
      setError(errorMessage)
      return { success: false, message: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  const clearError = () => {
    setError(null)
  }

  // Cargar productos al montar el hook
  useEffect(() => {
    loadProducts()
  }, [])

  return {
    products,
    loading,
    error,
    loadProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    clearError
  }
}

export default useProducts
