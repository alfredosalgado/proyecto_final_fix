import { useState, useEffect } from 'react'
import { useProducts } from '../hooks/useProducts'
import { X } from 'react-bootstrap-icons'
import { toast } from 'react-toastify'

const ProductForm = ({ product, onSuccess, onCancel }) => {
  const { createProduct, updateProduct } = useProducts()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    nombre: '',
    precio: '',
    stock: '',
    descripcion: '',
    imagen_url: ''
  })
  const [errors, setErrors] = useState({})

  const isEditing = Boolean(product)

  useEffect(() => {
    if (product) {
      setFormData({
        nombre: product.nombre || '',
        precio: product.precio || '',
        stock: product.stock || '',
        descripcion: product.descripcion || '',
        imagen_url: product.imagen_url || ''
      })
    }
  }, [product])

  const validateForm = () => {
    const newErrors = {}

    // Nombre
    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido'
    } else if (formData.nombre.length > 100) {
      newErrors.nombre = 'El nombre no puede exceder 100 caracteres'
    }

    // Precio
    if (!formData.precio) {
      newErrors.precio = 'El precio es requerido'
    } else {
      const precio = parseFloat(formData.precio)
      if (isNaN(precio) || precio <= 0) {
        newErrors.precio = 'El precio debe ser un número mayor a 0'
      } else if (precio > 999999.99) {
        newErrors.precio = 'El precio no puede exceder 999,999.99'
      }
    }

    // Stock
    if (!formData.stock && formData.stock !== '0') {
      newErrors.stock = 'El stock es requerido'
    } else {
      const stock = parseInt(formData.stock)
      if (isNaN(stock) || stock < 0) {
        newErrors.stock = 'El stock debe ser un número mayor o igual a 0'
      } else if (stock > 999999) {
        newErrors.stock = 'El stock no puede exceder 999,999'
      }
    }

    // Descripción
    if (formData.descripcion && formData.descripcion.length > 500) {
      newErrors.descripcion = 'La descripción no puede exceder 500 caracteres'
    }

    // URL de imagen
    if (formData.imagen_url) {
      try {
        new URL(formData.imagen_url)
        if (formData.imagen_url.length > 500) {
          newErrors.imagen_url = 'La URL de la imagen no puede exceder 500 caracteres'
        }
      } catch {
        newErrors.imagen_url = 'La URL de la imagen no es válida'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      const productData = {
        nombre: formData.nombre.trim(),
        precio: parseFloat(formData.precio),
        stock: parseInt(formData.stock),
        descripcion: formData.descripcion.trim() || null,
        imagen_url: formData.imagen_url.trim() || null
      }

      let result
      if (isEditing) {
        result = await updateProduct(product.id, productData)
      } else {
        result = await createProduct(productData)
      }

      if (result.success) {
        toast.success(
          isEditing
            ? 'Producto actualizado exitosamente'
            : 'Producto creado exitosamente'
        )
        onSuccess()
      } else {
        toast.error(result.message || 'Error al guardar producto')
      }
    } catch (error) {
      console.error('Error al guardar producto:', error)
      toast.error('Error al guardar producto')
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price) => {
    if (!price) return ''
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP'
    }).format(price)
  }

  return (
    <div className='modal show d-block' tabIndex='-1' style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className='modal-dialog modal-lg'>
        <div className='modal-content'>
          <div className='modal-header'>
            <h5 className='modal-title'>
              {isEditing ? 'Editar Producto' : 'Crear Nuevo Producto'}
            </h5>
            <button
              type='button'
              className='btn-close'
              onClick={onCancel}
              disabled={loading}
            >
              <X size={16} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className='modal-body'>
              <div className='row'>
                {/* Imagen Preview */}
                {formData.imagen_url && (
                  <div className='col-12 mb-3'>
                    <label className='form-label'>Vista previa de la imagen</label>
                    <div className='text-center'>
                      <img
                        src={formData.imagen_url}
                        alt='Vista previa'
                        className='img-thumbnail'
                        style={{ maxHeight: '200px', maxWidth: '100%' }}
                        onError={(e) => {
                          e.target.style.display = 'none'
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Nombre */}
                <div className='col-md-6 mb-3'>
                  <label htmlFor='nombre' className='form-label'>
                    Nombre del Producto *
                  </label>
                  <input
                    type='text'
                    className={`form-control ${errors.nombre ? 'is-invalid' : ''}`}
                    id='nombre'
                    name='nombre'
                    value={formData.nombre}
                    onChange={handleInputChange}
                    placeholder='Ej: iPhone 14 Pro'
                    maxLength='100'
                    disabled={loading}
                  />
                  {errors.nombre && (
                    <div className='invalid-feedback'>{errors.nombre}</div>
                  )}
                </div>

                {/* Precio */}
                <div className='col-md-6 mb-3'>
                  <label htmlFor='precio' className='form-label'>
                    Precio *
                  </label>
                  <div className='input-group'>
                    <span className='input-group-text'>$</span>
                    <input
                      type='number'
                      className={`form-control ${errors.precio ? 'is-invalid' : ''}`}
                      id='precio'
                      name='precio'
                      value={formData.precio}
                      onChange={handleInputChange}
                      placeholder='0.00'
                      step='0.01'
                      min='0'
                      max='999999.99'
                      disabled={loading}
                    />
                    {errors.precio && (
                      <div className='invalid-feedback'>{errors.precio}</div>
                    )}
                  </div>
                  {formData.precio && (
                    <small className='text-muted'>
                      Precio formateado: {formatPrice(formData.precio)}
                    </small>
                  )}
                </div>

                {/* Stock */}
                <div className='col-md-6 mb-3'>
                  <label htmlFor='stock' className='form-label'>
                    Stock *
                  </label>
                  <input
                    type='number'
                    className={`form-control ${errors.stock ? 'is-invalid' : ''}`}
                    id='stock'
                    name='stock'
                    value={formData.stock}
                    onChange={handleInputChange}
                    placeholder='0'
                    min='0'
                    max='999999'
                    disabled={loading}
                  />
                  {errors.stock && (
                    <div className='invalid-feedback'>{errors.stock}</div>
                  )}
                </div>

                {/* URL de Imagen */}
                <div className='col-md-6 mb-3'>
                  <label htmlFor='imagen_url' className='form-label'>
                    URL de la Imagen
                  </label>
                  <input
                    type='url'
                    className={`form-control ${errors.imagen_url ? 'is-invalid' : ''}`}
                    id='imagen_url'
                    name='imagen_url'
                    value={formData.imagen_url}
                    onChange={handleInputChange}
                    placeholder='https://ejemplo.com/imagen.jpg'
                    maxLength='500'
                    disabled={loading}
                  />
                  {errors.imagen_url && (
                    <div className='invalid-feedback'>{errors.imagen_url}</div>
                  )}
                  <small className='text-muted'>
                    Opcional. Debe ser una URL válida (https://...)
                  </small>
                </div>

                {/* Descripción */}
                <div className='col-12 mb-3'>
                  <label htmlFor='descripcion' className='form-label'>
                    Descripción
                  </label>
                  <textarea
                    className={`form-control ${errors.descripcion ? 'is-invalid' : ''}`}
                    id='descripcion'
                    name='descripcion'
                    value={formData.descripcion}
                    onChange={handleInputChange}
                    placeholder='Descripción detallada del producto...'
                    rows='4'
                    maxLength='500'
                    disabled={loading}
                  />
                  {errors.descripcion && (
                    <div className='invalid-feedback'>{errors.descripcion}</div>
                  )}
                  <small className='text-muted'>
                    {formData.descripcion.length}/500 caracteres
                  </small>
                </div>
              </div>
            </div>

            <div className='modal-footer'>
              <button
                type='button'
                className='btn btn-secondary'
                onClick={onCancel}
                disabled={loading}
              >
                Cancelar
              </button>
              <button
                type='submit'
                className='btn btn-primary'
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className='spinner-border spinner-border-sm me-2' role='status'>
                      <span className='visually-hidden'>Guardando...</span>
                    </span>
                    {isEditing ? 'Actualizando...' : 'Creando...'}
                  </>
                ) : (
                  isEditing ? 'Actualizar Producto' : 'Crear Producto'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ProductForm