import axiosInstance from '../config/axios.config.js'

export const authService = {
  login: async (credentials) => await axiosInstance.post('/api/v1/auth/signin', credentials),
  register: async (userData) => await axiosInstance.post('/api/v1/auth/signup', userData),
  getProfile: async () => await axiosInstance.get('/api/v1/auth/profile')
}

export const productService = {
  getAll: async () => await axiosInstance.get('/api/v1/products'),
  getById: async (id) => await axiosInstance.get(`/api/v1/products/${id}`),
  create: async (productData) => await axiosInstance.post('/api/v1/products', productData),
  update: async (id, productData) => await axiosInstance.put(`/api/v1/products/${id}`, productData),
  delete: async (id) => await axiosInstance.delete(`/api/v1/products/${id}`)
}

export const cartService = {
  getCart: async () => await axiosInstance.get('/api/v1/cart'),
  addToCart: async (productData) => await axiosInstance.post('/api/v1/cart/add', productData),
  updateCartItem: async (updateData) => await axiosInstance.put('/api/v1/cart/update', updateData),
  removeFromCart: async (productId) => await axiosInstance.delete(`/api/v1/cart/remove/${productId}`),
  clearCart: async () => await axiosInstance.delete('/api/v1/cart/clear'),
  processPurchase: async () => await axiosInstance.post('/api/v1/cart/purchase'),
  getPurchaseHistory: async () => await axiosInstance.get('/api/v1/purchases'),
  getPurchaseDetail: async (purchaseId) => await axiosInstance.get(`/api/v1/purchases/${purchaseId}`)
}

export default axiosInstance
