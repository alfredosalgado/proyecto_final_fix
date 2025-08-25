import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useProducts } from '../hooks/useProducts'
import { useCartStore } from '../stores/cartStore'
import { useAuthStore } from '../stores/authStore'
import LoadingSpinner from '../components/LoadingSpinner'
import { ArrowLeft, CartPlus, Star, StarFill } from 'react-bootstrap-icons'
import { toast } from 'react-toastify'

const ProductDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getProductById } = useProducts()
  const addToCart = useCartStore((state) => state.addToCart)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [addingToCart, setAddingToCart] = useState(false)

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true)
        setError(null)
        const result = await getProductById(id)
        if (result.success) {
          setProduct(result.data)
        } else {
          setError(result.message || 'Producto no encontrado')
        }
      } catch (err) {
        setError('Error al cargar el producto')
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      loadProduct()
    }
  }, [id])

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP'
    }).format(price)
  }

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.info('Debes iniciar sesión para agregar productos al carrito')
      navigate('/login')
      return
    }

    if (product.stock <= 0) {
      toast.error('Producto sin stock disponible')
      return
    }

    try {
      setAddingToCart(true)
      await addToCart(product.id, quantity)
      toast.success(`${product.nombre} agregado al carrito`)
    } catch (err) {
      toast.error(err.message || 'Error al agregar al carrito')
    } finally {
      setAddingToCart(false)
    }
  }

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity >= 1 && newQuantity <= product.stock) {
      setQuantity(newQuantity)
    }
  }

  if (loading) {
    return <LoadingSpinner text='Cargando producto...' />
  }

  if (error) {
    return (
      <div className='container py-5'>
        <div className='row justify-content-center'>
          <div className='col-md-6'>
            <div className='alert alert-danger text-center'>
              <h4>Error al cargar producto</h4>
              <p>{error}</p>
              <div className='d-flex gap-2 justify-content-center'>
                <button
                  className='btn btn-outline-secondary'
                  onClick={() => navigate(-1)}
                >
                  <ArrowLeft className='me-2' />
                  Volver
                </button>
                <Link to='/products' className='btn btn-primary'>
                  Ver todos los productos
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className='container py-5'>
        <div className='row justify-content-center'>
          <div className='col-md-6'>
            <div className='alert alert-warning text-center'>
              <h4>Producto no encontrado</h4>
              <p>El producto que buscas no existe o ha sido eliminado.</p>
              <Link to='/products' className='btn btn-primary'>
                Ver todos los productos
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className='container py-4'>
      {/* Breadcrumb */}
      <nav aria-label='breadcrumb' className='mb-4'>
        <ol className='breadcrumb'>
          <li className='breadcrumb-item'>
            <Link to='/' className='text-decoration-none'>Inicio</Link>
          </li>
          <li className='breadcrumb-item'>
            <Link to='/products' className='text-decoration-none'>Productos</Link>
          </li>
          <li className='breadcrumb-item active' aria-current='page'>
            {product.nombre}
          </li>
        </ol>
      </nav>

      {/* Back Button */}
      <div className='mb-4'>
        <button
          className='btn btn-outline-secondary'
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className='me-2' />
          Volver
        </button>
      </div>

      <div className='row'>
        {/* Product Image */}
        <div className='col-lg-6 mb-4'>
          <div className='position-relative'>
            <img
              src={product.imagen_url || '/api/placeholder/600/600'}
              alt={product.nombre}
              className='img-fluid rounded shadow'
              style={{ width: '100%', maxHeight: '600px', objectFit: 'cover' }}
              onError={(e) => {
                e.target.src = '/api/placeholder/600/600'
              }}
            />
            {product.stock <= 0 && (
              <div className='position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-50 rounded'>
                <span className='badge bg-danger fs-4'>Sin Stock</span>
              </div>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className='col-lg-6'>
          <div className='h-100 d-flex flex-column'>
            {/* Category */}
            {product.categoria && (
              <div className='mb-2'>
                <span className='badge bg-secondary'>{product.categoria}</span>
              </div>
            )}

            {/* Title */}
            <h1 className='h2 mb-3'>{product.nombre}</h1>

            {/* Price */}
            <div className='mb-4'>
              <h3 className='text-primary-custom mb-0'>
                {formatPrice(product.precio)}
              </h3>
            </div>

            {/* Description */}
            <div className='mb-4'>
              <h5>Descripción</h5>
              <p className='text-muted'>
                {product.descripcion || 'Sin descripción disponible'}
              </p>
            </div>

            {/* Stock Info */}
            <div className='mb-4'>
              <div className='d-flex align-items-center gap-2'>
                <span className='fw-bold'>Stock disponible:</span>
                <span className={`badge ${product.stock > 10 ? 'bg-success' : product.stock > 0 ? 'bg-warning' : 'bg-danger'}`}>
                  {product.stock > 0 ? `${product.stock} unidades` : 'Sin stock'}
                </span>
              </div>
            </div>

            {/* Quantity and Add to Cart */}
            {product.stock > 0 && (
              <div className='mb-4'>
                <div className='row g-3 align-items-end'>
                  <div className='col-auto'>
                    <label htmlFor='quantity' className='form-label fw-bold'>
                      Cantidad
                    </label>
                    <div className='input-group' style={{ width: '120px' }}>
                      <button
                        className='btn btn-outline-secondary'
                        type='button'
                        onClick={() => handleQuantityChange(quantity - 1)}
                        disabled={quantity <= 1}
                      >
                        -
                      </button>
                      <input
                        type='number'
                        className='form-control text-center'
                        id='quantity'
                        value={quantity}
                        onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1)}
                        min='1'
                        max={product.stock}
                      />
                      <button
                        className='btn btn-outline-secondary'
                        type='button'
                        onClick={() => handleQuantityChange(quantity + 1)}
                        disabled={quantity >= product.stock}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className='col'>
                    <button
                      className='btn btn-primary btn-lg w-100'
                      onClick={handleAddToCart}
                      disabled={addingToCart || product.stock <= 0}
                    >
                      {addingToCart ? (
                        <>
                          <span className='spinner-border spinner-border-sm me-2' />
                          Agregando...
                        </>
                      ) : (
                        <>
                          <CartPlus className='me-2' />
                          Agregar al Carrito
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Out of Stock Message */}
            {product.stock <= 0 && (
              <div className='alert alert-warning'>
                <h6 className='mb-1'>Producto sin stock</h6>
                <p className='mb-0 small'>Este producto no está disponible en este momento.</p>
              </div>
            )}

            {/* Additional Info */}
            <div className='mt-auto'>
              <div className='card bg-light'>
                <div className='card-body'>
                  <h6 className='card-title'>Información adicional</h6>
                  <ul className='list-unstyled mb-0 small'>
                    <li>✓ Envío gratis en compras superiores a $50.000</li>
                    <li>✓ Garantía de satisfacción</li>
                    <li>✓ Atención al cliente especializada</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail