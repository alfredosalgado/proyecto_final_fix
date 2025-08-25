-- =============================================
-- INSERCIÓN DE PRODUCTOS DEMO PARA POSTGRESQL
-- =============================================
-- Este script inserta productos de demostración basados en los servicios reales
-- Productos extraídos de info.md con URLs e información específica
-- 
-- INSTRUCCIONES:
-- 1. Ejecutar primero DDL_postgresql.sql para crear las tablas
-- 2. Ejecutar demo_users.sql para crear usuarios demo
-- 3. Ejecutar este script para insertar productos demo

-- Insertar productos de servicios espirituales
INSERT INTO productos (nombre, precio, stock, descripcion, imagen_url, categoria) VALUES
(
    'Lectura Rápida',
    2000.00,
    100,
    'Una consulta breve y directa para responder una pregunta específica. Perfecta cuando necesitas una respuesta rápida y clara sobre una situación particular.',
    'https://asew.cl/imgproyectofinal/lecturarapida.jpg',
    'Servicios Espirituales'
),
(
    'Lectura Rápida 3 Preguntas',
    5000.00,
    100,
    'Una consulta breve que incluye tres preguntas específicas sobre temas de tu interés. Ideal para obtener orientación sobre varios aspectos en una misma sesión.',
    'https://asew.cl/imgproyectofinal/lroferta.jpg',
    'Servicios Espirituales'
),
(
    'Lectura Completa',
    25000.00,
    50,
    'Una consulta completa, de una hora, que abarca todos los aspectos de tu vida: amor, trabajo, brujerías y espiritualidad. Ideal para ver qué es lo que está bloqueando tus caminos y obtener una visión más clara de tu situación actual. No se responden preguntas sobre muertes, embarazos o salud.',
    'https://asew.cl/imgproyectofinal/lecturacompleta.jpg',
    'Servicios Espirituales'
),
(
    'Canalización y/o Conexión',
    100000.00,
    25,
    'Consiste en contactar al ser querido que ya no está en este plano. Precio especial de oferta disponible.',
    'https://asew.cl/imgproyectofinal/canalizacion.jpg',
    'Servicios Espirituales'
),
(
    'Limpieza Energética de Hogares',
    200000.00,
    30,
    'Consiste en limpiar y armonizar las energías del hogar, eliminando energías negativas, bloqueos y entidades que puedan estar afectando el bienestar y la paz del espacio y sus habitantes.',
    'https://asew.cl/imgproyectofinal/limpieza.jpg',
    'Servicios Espirituales'
)
ON CONFLICT DO NOTHING;

-- Verificar que los productos se insertaron correctamente
SELECT 
    id, 
    nombre, 
    precio, 
    stock,
    categoria,
    created_at 
FROM productos 
WHERE categoria = 'Servicios Espirituales'
ORDER BY precio ASC;

-- =============================================
-- RESUMEN DE PRODUCTOS INSERTADOS
-- =============================================
-- 
-- 🔮 SERVICIOS ESPIRITUALES:
-- 
-- 1. Lectura Rápida - $2,000
--    Consulta breve para una pregunta específica
-- 
-- 2. Lectura Rápida 3 Preguntas - $5,000
--    Consulta con tres preguntas específicas
-- 
-- 3. Lectura Completa - $25,000
--    Consulta completa de una hora sobre todos los aspectos de la vida
-- 
-- 4. Canalización y/o Conexión - $100,000
--    Contacto con seres queridos que ya no están en este plano
-- 
-- 5. Limpieza Energética de Hogares - $200,000
--    Limpieza y armonización de energías del hogar
-- 
-- Todos los productos incluyen las URLs de imágenes originales
-- y descripciones detalladas basadas en la información proporcionada.
-- 
-- =============================================