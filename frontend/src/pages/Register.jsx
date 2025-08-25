import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '../routes'
import { useAuthStore } from '../stores/authStore'
import { useForm } from '../hooks/useForm'
import { Eye, EyeSlash, PersonFill, LockFill, EnvelopeFill, GeoAltFill } from 'react-bootstrap-icons'
import { toast } from 'react-toastify'

const Register = () => {
  const navigate = useNavigate()
  const register = useAuthStore((state) => state.register)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const loading = useAuthStore((state) => state.loading)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [acceptTerms, setAcceptTerms] = useState(false)

  const {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldError
  } = useForm({
    initialValues: {
      usuario: '',
      mail: '',
      password: '',
      confirmPassword: '',
      direccion: ''
    },
    validate: (values) => {
      const errors = {}

      if (!values.usuario) {
        errors.usuario = 'El nombre de usuario es requerido'
      } else if (values.usuario.length < 3) {
        errors.usuario = 'El nombre de usuario debe tener al menos 3 caracteres'
      }

      if (!values.mail) {
        errors.mail = 'El email es requerido'
      } else if (!/\S+@\S+\.\S+/.test(values.mail)) {
        errors.mail = 'El email no es válido'
      }

      if (!values.password) {
        errors.password = 'La contraseña es requerida'
      } else if (values.password.length < 6) {
        errors.password = 'La contraseña debe tener al menos 6 caracteres'
      }
      // Removemos la validación estricta de mayúsculas, minúsculas y números
      // para hacer el registro más accesible

      if (!values.confirmPassword) {
        errors.confirmPassword = 'Confirma tu contraseña'
      } else if (values.password !== values.confirmPassword) {
        errors.confirmPassword = 'Las contraseñas no coinciden'
      }

      if (!values.direccion) {
        errors.direccion = 'La dirección es requerida'
      } else if (values.direccion.length < 10) {
        errors.direccion = 'La dirección debe tener al menos 10 caracteres'
      }

      if (!acceptTerms) {
        errors.terms = 'Debes aceptar los términos y condiciones'
      }

      return errors
    },
    onSubmit: async (values) => {
      try {
        await register(values)
        toast.success('¡Cuenta creada exitosamente! Bienvenido.')
        navigate(ROUTES.HOME)
      } catch (err) {
        const errorMessage = err.message || 'Error al crear la cuenta'
        toast.error(errorMessage)

        // Manejar errores específicos del backend
        if (err.message.includes('ya está registrado')) {
          setFieldError('mail', 'Este email ya está registrado')
        } else if (err.message.includes('No se pudo conectar')) {
          toast.error('Error de conexión. Verifica que el servidor esté funcionando.')
        } else if (err.message.includes('Datos de entrada inválidos')) {
          toast.error('Por favor, verifica que todos los campos estén completos y sean válidos.')
        }
      }
    }
  })

  // Redirigir si ya está autenticado
  useEffect(() => {
    if (isAuthenticated) {
      navigate(ROUTES.HOME)
    }
  }, [isAuthenticated, navigate])

  return (
    <div className='container py-5'>
      <div className='row justify-content-center'>
        <div className='col-md-6 col-lg-5'>
          <div className='card shadow-lg border-0'>
            <div className='card-body p-5'>
              {/* Header */}
              <div className='text-center mb-4'>
                <h2 className='fw-bold text-primary-custom mb-2'>
                  Crear Cuenta
                </h2>
                <p className='text-muted'>
                  Únete a nuestra comunidad esotérica
                </p>
              </div>

              {/* Register Form */}
              <form onSubmit={handleSubmit} noValidate>
                {/* Usuario Field */}
                <div className='mb-3'>
                  <label htmlFor='usuario' className='form-label'>
                    <PersonFill className='me-2' />
                    Nombre de usuario
                  </label>
                  <input
                    type='text'
                    className={`form-control ${touched.usuario && errors.usuario ? 'is-invalid' : ''}`}
                    id='usuario'
                    name='usuario'
                    value={values.usuario}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder='Tu nombre de usuario'
                    disabled={isSubmitting || loading}
                  />
                  {touched.usuario && errors.usuario && (
                    <div className='invalid-feedback'>
                      {errors.usuario}
                    </div>
                  )}
                </div>

                {/* Email Field */}
                <div className='mb-3'>
                  <label htmlFor='mail' className='form-label'>
                    <EnvelopeFill className='me-2' />
                    Email
                  </label>
                  <input
                    type='email'
                    className={`form-control ${touched.mail && errors.mail ? 'is-invalid' : ''}`}
                    id='mail'
                    name='mail'
                    value={values.mail}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder='tu@email.com'
                    disabled={isSubmitting || loading}
                  />
                  {touched.mail && errors.mail && (
                    <div className='invalid-feedback'>
                      {errors.mail}
                    </div>
                  )}
                </div>

                {/* Password Field */}
                <div className='mb-3'>
                  <label htmlFor='password' className='form-label'>
                    <LockFill className='me-2' />
                    Contraseña
                  </label>
                  <div className='input-group'>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className={`form-control ${touched.password && errors.password ? 'is-invalid' : ''}`}
                      id='password'
                      name='password'
                      value={values.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder='Mínimo 6 caracteres'
                      disabled={isSubmitting || loading}
                    />
                    <button
                      type='button'
                      className='btn btn-outline-secondary'
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isSubmitting || loading}
                    >
                      {showPassword ? <EyeSlash size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {touched.password && errors.password && (
                    <div className='invalid-feedback'>
                      {errors.password}
                    </div>
                  )}
                </div>

                {/* Confirm Password Field */}
                <div className='mb-3'>
                  <label htmlFor='confirmPassword' className='form-label'>
                    <LockFill className='me-2' />
                    Confirmar contraseña
                  </label>
                  <div className='input-group'>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      className={`form-control ${touched.confirmPassword && errors.confirmPassword ? 'is-invalid' : ''}`}
                      id='confirmPassword'
                      name='confirmPassword'
                      value={values.confirmPassword}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder='Repite tu contraseña'
                      disabled={isSubmitting || loading}
                    />
                    <button
                      type='button'
                      className='btn btn-outline-secondary'
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      disabled={isSubmitting || loading}
                    >
                      {showConfirmPassword ? <EyeSlash size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {touched.confirmPassword && errors.confirmPassword && (
                    <div className='invalid-feedback'>
                      {errors.confirmPassword}
                    </div>
                  )}
                </div>

                {/* Direccion Field */}
                <div className='mb-4'>
                  <label htmlFor='direccion' className='form-label'>
                    <GeoAltFill className='me-2' />
                    Dirección
                  </label>
                  <input
                    type='text'
                    className={`form-control ${touched.direccion && errors.direccion ? 'is-invalid' : ''}`}
                    id='direccion'
                    name='direccion'
                    value={values.direccion}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder='Tu dirección completa'
                    disabled={isSubmitting || loading}
                  />
                  {touched.direccion && errors.direccion && (
                    <div className='invalid-feedback'>
                      {errors.direccion}
                    </div>
                  )}
                </div>

                {/* Terms and Conditions */}
                <div className='mb-3'>
                  <div className='form-check'>
                    <input
                      className='form-check-input'
                      type='checkbox'
                      id='terms'
                      required
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      disabled={isSubmitting || loading}
                    />
                    <label className='form-check-label' htmlFor='terms'>
                      Acepto los{' '}
                      <Link to='/terms' className='text-primary-custom text-decoration-none'>
                        términos y condiciones
                      </Link>
                      {' '}y la{' '}
                      <Link to='/privacy' className='text-primary-custom text-decoration-none'>
                        política de privacidad
                      </Link>
                    </label>
                  </div>
                  {errors.terms && (
                    <div className='text-danger small mt-1'>
                      {errors.terms}
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <div className='d-grid mb-3'>
                  <button
                    type='submit'
                    className='btn btn-primary btn-lg'
                    disabled={isSubmitting || loading}
                  >
                    {isSubmitting || loading
                      ? (
                        <>
                          <span className='spinner-border spinner-border-sm me-2' role='status' aria-hidden='true' />
                          Creando cuenta...
                        </>
                        )
                      : (
                          'Crear Cuenta'
                        )}
                  </button>
                </div>

                {/* Divider */}
                <hr className='my-4' />

                {/* Login Link */}
                <div className='text-center'>
                  <p className='mb-0'>
                    ¿Ya tienes una cuenta?{' '}
                    <Link to={ROUTES.LOGIN} className='text-primary-custom text-decoration-none fw-bold'>
                      Inicia sesión aquí
                    </Link>
                  </p>
                </div>
              </form>
            </div>
          </div>

          {/* Security Info */}
          <div className='card mt-3 border-0 bg-light'>
            <div className='card-body text-center py-3'>
              <small className='text-muted'>
                <LockFill className='me-1' />
                Tu información está protegida con encriptación de nivel bancario
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register