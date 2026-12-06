-- urgencia de cada producto
SELECT nombre,
  CASE
    WHEN vencimiento < CURRENT_DATE THEN 'vencido'
    WHEN vencimiento - CURRENT_DATE <= 3 THEN 'urgente'
    ELSE 'normal'
  END AS urgencia
FROM productos;

-- urgencia con 4 niveles
SELECT nombre, vencimiento,
  CASE
    WHEN vencimiento < CURRENT_DATE THEN 'vencido'
    WHEN vencimiento - CURRENT_DATE <= 3 THEN 'urgente'
    WHEN vencimiento - CURRENT_DATE <= 7 THEN 'pronto'
    ELSE 'normal'
  END AS urgencia
FROM productos
ORDER BY vencimiento;

-- vencen en 3 dias o menos
SELECT nombre, vencimiento FROM productos WHERE vencimiento - CURRENT_DATE <= 3;

-- dias restantes, de mayor a menor
SELECT nombre, vencimiento - CURRENT_DATE AS dias_restantes
FROM productos
ORDER BY dias_restantes DESC;

-- cuantos productos hay
SELECT COUNT(*) FROM productos;

-- suma de cantidad
SELECT SUM(cantidad) FROM productos;

-- cuantos vencidos
SELECT COUNT(*) FROM productos WHERE vencimiento < CURRENT_DATE;

-- fecha mas cercana
SELECT MIN(vencimiento) FROM productos;

-- cuantos por urgencia
SELECT
  CASE
    WHEN vencimiento < CURRENT_DATE THEN 'vencido'
    WHEN vencimiento - CURRENT_DATE <= 3 THEN 'urgente'
    ELSE 'normal'
  END AS urgencia,
  COUNT(*) AS total
FROM productos
GROUP BY urgencia;

-- stock de lo no vencido
SELECT SUM(cantidad) FROM productos WHERE vencimiento >= CURRENT_DATE;

-- por cantidad, de mayor a menor
SELECT nombre, cantidad FROM productos ORDER BY cantidad DESC;

-- los 2 con mas cantidad
SELECT nombre, cantidad FROM productos ORDER BY cantidad DESC LIMIT 2;

-- vencen en los proximos 7 dias
SELECT * FROM productos
WHERE vencimiento BETWEEN CURRENT_DATE AND CURRENT_DATE + 7;