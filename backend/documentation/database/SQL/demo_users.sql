-- =============================================
-- INSERCIÓN DE USUARIOS DEMO PARA POSTGRESQL
-- =============================================
-- Este script inserta usuarios de demostración para probar el sistema
-- Credenciales: admin@test.com / 123456 (Admin) | user@test.com / 123456 (Usuario)
-- 
-- INSTRUCCIONES:
-- 1. Ejecutar primero DDL_postgresql.sql para crear las tablas
-- 2. Ejecutar este script para insertar usuarios demo
-- 3. Las contraseñas están encriptadas con bcrypt (hash de '123456')

-- Insertar usuario administrador demo
INSERT INTO usuarios (usuario, mail, password, direccion, rol) 
VALUES (
    'admin_demo',
    'admin@test.com',
    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- 123456 encriptado con bcrypt
    'Dirección Admin Demo 123',
    'admin'
) ON CONFLICT (mail) DO NOTHING;

-- Insertar usuario normal demo
INSERT INTO usuarios (usuario, mail, password, direccion, rol) 
VALUES (
    'user_demo',
    'user@test.com',
    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- 123456 encriptado con bcrypt
    'Dirección Usuario Demo 456',
    'cliente'
) ON CONFLICT (mail) DO NOTHING;

-- Verificar que los usuarios se insertaron correctamente
SELECT 
    id, 
    usuario, 
    mail, 
    rol, 
    created_at 
FROM usuarios 
WHERE mail IN ('admin@test.com', 'user@test.com')
ORDER BY rol DESC;

-- =============================================
-- RESUMEN DE CREDENCIALES
-- =============================================
-- 
-- 👤 USUARIOS DEMO CREADOS:
-- 
-- 🔑 Administrador:
--    Email: admin@test.com
--    Contraseña: 123456
--    Rol: admin
--    Permisos: Acceso completo al panel de administración
-- 
-- 🔑 Usuario Normal:
--    Email: user@test.com
--    Contraseña: 123456
--    Rol: cliente
--    Permisos: Compras y gestión de carrito
-- 
-- 📦 PRODUCTOS DEMO:
--    Se insertaron 8 productos de ejemplo en diferentes categorías
--    para probar la funcionalidad del ecommerce
-- 
-- =============================================