CREATE TABLE productos(
    id SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    cantidad INTEGER CHECK (cantidad>0) NOT NULL,
    precioNormal NUMERIC(10,2) CHECK (precioNormal>0) NOT NULL,
    vencimiento DATE NOT NULL,
    decisionPromocion TEXT CHECK( decisionPromocion IN ('aceptada', 'modificada', 'mantenida')),
    porcentaje INTEGER CHECK(porcentaje BETWEEN 1 AND 99)
);
ALTER TABLE productos ADD CONSTRAINT productos_nombre_check CHECK (TRIM(nombre) <> '');
ALTER TABLE productos ADD COLUMN tipoPromocion TEXT CHECK (tipoPromocion IN ('descuento', '2x1'));
