-- Días que faltan para vencer, del más urgente al menos urgente
SELECT nombre, vencimiento - CURRENT_DATE AS dias_restantes
FROM productos
ORDER BY dias_restantes;

-- todos los productos, del que vence antes al que vence después
SELECT * FROM productos ORDER BY vencimiento;

-- productos vencidos
SELECT * FROM productos WHERE vencimiento < CURRENT_DATE;

-- productos que vencen hoy
SELECT * FROM productos WHERE vencimiento = CURRENT_DATE;

-- productos que vencen entre hoy y dentro de 3 días
SELECT * FROM productos
WHERE vencimiento BETWEEN CURRENT_DATE AND CURRENT_DATE + 3;

-- días restantes de todos, del que más días tiene al que menos
SELECT nombre, vencimiento - CURRENT_DATE AS dias_restantes
FROM productos
ORDER BY dias_restantes DESC;

-- productos que vencen en más de 7 días
SELECT * FROM productos WHERE vencimiento - CURRENT_DATE > 7;

-- los 3 más urgentes entre los que no han vencido
SELECT nombre, vencimiento
FROM productos
WHERE vencimiento >= CURRENT_DATE
ORDER BY vencimiento ASC
LIMIT 3;