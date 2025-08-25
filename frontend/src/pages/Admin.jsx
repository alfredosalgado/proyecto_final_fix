import { useState, useEffect } from 'react'
import { useProducts } from '../hooks/useProducts'
import { useAuthStore } from '../stores/authStore'
import LoadingSpinner from '../components/LoadingSpinner'
import ProductForm from '../components/ProductForm'
import {
  Plus,
  Pencil,
  Trash,
  Eye,
  Search,
  Grid,
  List
} from 'react-bootstrap-icons'
import { toast } from 'react-toastify'

const Admin = () => {
  const { products, loading, error, loadProducts, deleteProduct } = useProducts()
  const user = useAuthStore((state) => state.user)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState('grid')
  const [deleteLoading, setDeleteLoading] = useState(null)

  useEffect(() => {
    loadProducts()
  }, [])

  // Verificar permisos de admin
  if (user?.rol !== 'admin') {
    return (
      <div className='container mt-5'>
        <div className='row justify-content-center'>
          <div className='col-md-6'>
            <div className='alert alert-danger text-center'>
              <h4>Acceso Denegado</h4>
              <p>No tienes permisos para acceder a esta página.</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const handleCreateProduct = () => {
    setEditingProduct(null)
    setShowForm(true)
  }

  const handleEditProduct = (product) => {
    setEditingProduct(product)
    setShowForm(true)
  }

  const handleDeleteProduct = async (productId, productName) => {
    if (!window.confirm(`¿Estás seguro de que quieres eliminar "${productName}"?`)) {
      return
    }

    setDeleteLoading(productId)
    try {
      const result = await deleteProduct(productId)
      if (result.success) {
        toast.success('Producto eliminado exitosamente')
      } else {
        toast.error(result.message || 'Error al eliminar producto')
      }
    } catch (error) {
      toast.error('Error al eliminar producto')
    } finally {
      setDeleteLoading(null)
    }
  }

  const handleFormSuccess = () => {
    setShowForm(false)
    setEditingProduct(null)
    loadProducts()
  }

  const filteredProducts = products.filter(product =>
    product.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.descripcion?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP'
    }).format(price)
  }

  if (loading && products.length === 0) {
    return <LoadingSpinner text='Cargando productos...' />
  }

  return (
    <div className='container py-4'>
      {/* Header */}
      <div className='row mb-4'>
        <div className='col-12'>
          <div className='d-flex justify-content-between align-items-center'>
            <div>
              <h1 className='h3 mb-1'>Administración de Productos</h1>
              <p className='text-muted mb-0'>Gestiona el catálogo de productos</p>
            </div>
            <button
              className='btn btn-primary'
              onClick={handleCreateProduct}
            >
              <Plus size={16} className='me-2' />
              Nuevo Producto
            </button>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className='row mb-4'>
        <div className='col-md-8'>
          <div className='input-group'>
            <span className='input-group-text'>
              <Search size={16} />
            </span>
            <input
              type='text'
              className='form-control'
              placeholder='Buscar productos...'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className='col-md-4'>
          <div className='btn-group w-100' role='group'>
            <button
              type='button'
              className={`btn ${viewMode === 'grid' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setViewMode('grid')}
            >
              <Grid size={16} className='me-1' />
              Cuadrícula
            </button>
            <button
              type='button'
              className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setViewMode('list')}
            >
              <List size={16} className='me-1' />
              Lista
            </button>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className='alert alert-danger'>
          <h5>Error al cargar productos</h5>
          <p>{error}</p>
          <button className='btn btn-outline-danger' onClick={loadProducts}>
            Reintentar
          </button>
        </div>
      )}

      {/* Products Grid/List */}
      {viewMode === 'grid' ? (
        <div className='row'>
          {filteredProducts.length > 0 ? (
            filteredProducts.map(product => (
              <div key={product.id} className='col-lg-4 col-md-6 mb-4'>
                <div className='card h-100'>
                  <div className='position-relative'>
                    <img
                      src={product.imagen_url || '/api/placeholder/300/200'}
                      className='card-img-top'
                      alt={product.nombre}
                      style={{ height: '200px', objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.src = '/api/placeholder/300/200'
                      }}
                    />
                    {product.stock <= 0 && (
                      <div className='position-absolute top-0 end-0 m-2'>
                        <span className='badge bg-danger'>Sin Stock</span>
                      </div>
                    )}
                    {product.stock > 0 && product.stock <= 5 && (
                      <div className='position-absolute top-0 end-0 m-2'>
                        <span className='badge bg-warning text-dark'>Poco Stock</span>
                      </div>
                    )}
                  </div>
                  <div className='card-body d-flex flex-column'>
                    <h6 className='card-title'>{product.nombre}</h6>
                    <p className='card-text text-muted small flex-grow-1'>
                      {product.descripcion && product.descripcion.length > 100
                        ? `${product.descripcion.substring(0, 100)}...`
                        : product.descripcion || 'Sin descripción'}
                    </p>
                    <div className='d-flex justify-content-between align-items-center mb-3'>
                      <span className='h6 mb-0 text-primary'>
                        {formatPrice(product.precio)}
                      </span>
                      <small className='text-muted'>
                        Stock: {product.stock}
                      </small>
                    </div>
                    <div className='d-flex gap-2'>
                      <button
                        className='btn btn-outline-primary btn-sm flex-grow-1'
                        onClick={() => handleEditProduct(product)}
                      >
                        <Pencil size={14} className='me-1' />
                        Editar
                      </button>
                      <button
                        className='btn btn-outline-danger btn-sm'
                        onClick={() => handleDeleteProduct(product.id, product.nombre)}
                        disabled={deleteLoading === product.id}
                      >
                        {deleteLoading === product.id ? (
                          <div className='spinner-border spinner-border-sm' role='status'>
                            <span className='visually-hidden'>Eliminando...</span>
                          </div>
                        ) : (
                          <Trash size={14} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className='col-12'>
              <div className='text-center py-5'>
                <h5>No se encontraron productos</h5>
                <p className='text-muted'>No hay productos que coincidan con tu búsqueda.</p>
                {searchTerm && (
                  <button
                    className='btn btn-outline-primary'
                    onClick={() => setSearchTerm('')}
                  >
                    Limpiar búsqueda
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className='table-responsive'>
          <table className='table table-hover'>
            <thead>
              <tr>
                <th>Imagen</th>
                <th>Nombre</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Descripción</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map(product => (
                  <tr key={product.id}>
                    <td>
                      <img
                        src={product.imagen_url || '/api/placeholder/60/60'}
                        alt={product.nombre}
                        className='rounded'
                        style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                        onError={(e) => {
                          e.target.src = '/api/placeholder/60/60'
                        }}
                      />
                    </td>
                    <td>
                      <div>
                        <div className='fw-bold'>{product.nombre}</div>
                        <small className='text-muted'>ID: {product.id}</small>
                      </div>
                    </td>
                    <td>{formatPrice(product.precio)}</td>
                    <td>
                      <span className={`badge ${
                        product.stock <= 0 ? 'bg-danger' :
                        product.stock <= 5 ? 'bg-warning text-dark' :
                        'bg-success'
                      }`}>
                        {product.stock}
                      </span>
                    </td>
                    <td>
                      <div style={{ maxWidth: '200px' }}>
                        {product.descripcion && product.descripcion.length > 50
                          ? `${product.descripcion.substring(0, 50)}...`
                          : product.descripcion || 'Sin descripción'}
                      </div>
                    </td>
                    <td>
                      <div className='d-flex gap-1'>
                        <button
                          className='btn btn-outline-primary btn-sm'
                          onClick={() => handleEditProduct(product)}
                          title='Editar producto'
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          className='btn btn-outline-danger btn-sm'
                          onClick={() => handleDeleteProduct(product.id, product.nombre)}
                          disabled={deleteLoading === product.id}
                          title='Eliminar producto'
                        >
                          {deleteLoading === product.id ? (
                            <div className='spinner-border spinner-border-sm' role='status'>
                              <span className='visually-hidden'>Eliminando...</span>
                            </div>
                          ) : (
                            <Trash size={14} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan='6' className='text-center py-4'>
                    <h5>No se encontraron productos</h5>
                    <p className='text-muted mb-0'>No hay productos que coincidan con tu búsqueda.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Form Modal */}
      {showForm && (
        <ProductForm
          product={editingProduct}
          onSuccess={handleFormSuccess}
          onCancel={() => {
            setShowForm(false)
            setEditingProduct(null)
          }}
        />
      )}
    </div>
  )
}

export default Admin