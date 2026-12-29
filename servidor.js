//
const pool=require("./db")
const express=require("express")

const path=require("node:path");

const servidor=express()

//express pueda interpretar las solicitudes con formato json de parte del cliente 
servidor.use(express.json())

servidor.get("/",(req,res)=>{
    return res.sendFile(path.join(__dirname,"index.html"))
})

servidor.get("/script.js",(req,res)=>{
    return res.sendFile(path.join(__dirname,"script.js"))
})

servidor.get("/style.css",(req,res)=>{
    return res.sendFile(path.join(__dirname,"style.css"))
})

// Archivos del frontend que el navegador necesita importar.
const archivosFrontend = [
    "calcularDescuento.js",
    "calcularDias.js",
    "determinarUrgencia.js",
    "mostrarProductos.js",
    "recomendarPromocion.js",
    "validarProducto.js"
];

// Crea una ruta para cada archivo de la lista.
archivosFrontend.forEach((archivo) => {
    servidor.get("/" + archivo, (req, res) => {
        return res.sendFile(path.join(__dirname, archivo));
    });
});

//post
servidor.post("/productos",async(req,res)=>{
    const nombre=req.body?.Nombre
    const cantidad=req.body?.Cantidad
    const precioNormal=req.body?.PrecioNormal
    const vencimiento=req.body?.Vencimiento

    if (typeof nombre !== "string" || nombre.trim() === "") {
        return res.status(400).json({
            error: "El nombre es obligatorio y no puede estar vacío"
        });
    }

    
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
        return res.status(400).json({
            error: "La cantidad debe ser un entero mayor que cero"
        });
    }

    
    if (!Number.isFinite(precioNormal) || precioNormal <= 0) {
        return res.status(400).json({
            error: "El precio debe ser un número mayor que cero"
        });
    }

    if (vencimiento === undefined || vencimiento === null || vencimiento === "") {
        return res.status(400).json({
            error: "Debe ingresar una fecha"
        });
    }

    const fechaUTC = new Date(`${vencimiento}T00:00:00.000Z`);

    if (!Number.isFinite(fechaUTC.getTime()) || fechaUTC.toISOString().slice(0, 10) !== vencimiento) {
        return res.status(400).json({
            error: "La fecha no es válida"
        });
    }

    const fechaLocal = new Date(`${vencimiento}T00:00:00`);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (fechaLocal < hoy) {
        return res.status(400).json({
            error: "No se puede registrar un producto vencido"
        });
    }

    try{
        const resultado=await pool.query(`INSERT INTO productos(nombre,cantidad,precionormal,vencimiento) VALUES($1,$2,$3,$4) RETURNING id, nombre AS "Nombre" , cantidad AS "Cantidad", precionormal::float AS "PrecioNormal", vencimiento::text AS "Vencimiento", decisionpromocion AS "decisionPromocion", tipopromocion AS "tipoPromocion",porcentaje`,[nombre.trim(),cantidad,precioNormal,vencimiento])

        return res.status(201).json(resultado.rows[0])

    }catch(error){
        console.log(error)

        if (error.code === "23514" || error.code === "22003") {
            return res.status(400).json({ error: "Algún dato está fuera de los límites permitidos." })
        }
        
        return res.status(500).json({error:"Error en el servidor"})
    }
})

servidor.patch("/productos/:id", async(req,res)=>{

    const id=Number(req.params.id)

    if(!Number.isInteger(id)||id<=0){
        return res.status(400).json({
            error: "ID invalido!"
        });
    }

    const cantidad = req.body?.Cantidad;
    const decision = req.body?.decisionPromocion;
    const porcentaje=req.body?.porcentaje
    const tipoPromocion=req.body?.tipoPromocion
    

    if (cantidad === undefined && decision === undefined) {
        return res.status(400).json({ error: "Envía una cantidad o una decisión." });
    }

    // Valida todo antes de modificar el producto.
    if (cantidad !== undefined && (!Number.isInteger(cantidad) || cantidad <= 0)) {
        return res.status(400).json({ error: "La cantidad debe ser un entero positivo." });
    }

    if (decision !== undefined &&   (//false
                decision !== "aceptada" &&
                decision !== "modificada" &&
                decision !== "mantenida"
            )
        ) {
        return res.status(400).json({
            error: "La decisión no es válida."
        });
    }

    if (decision === "modificada" && porcentaje === undefined) {
        return res.status(400).json({
            error: "Debes enviar el porcentaje para modificar la promoción."
        });
    }

    // El tipo solo se guarda al aceptar una promoción.
    if (tipoPromocion !== undefined && decision !== "aceptada") {
        return res.status(400).json({
            error: "El tipo de promoción solo se envía al aceptar."
        });
    }

    if (tipoPromocion !== undefined && tipoPromocion !== "descuento" && tipoPromocion !== "2x1") {
        return res.status(400).json({
            error: "El tipo de promoción no es válido."
        });
    }

    if (tipoPromocion === "descuento" && porcentaje === undefined) {
        return res.status(400).json({
            error: "Debes enviar el porcentaje del descuento aceptado."
        });
    }

    if (porcentaje !== undefined && (!Number.isInteger(porcentaje) || porcentaje <= 0 ||porcentaje>99)) {
        return res.status(400).json({ error: "El porcentaje debe ser entre 1 y 99." });
    }
    try{
        // Si llega una decisión, reemplaza el tipo y el porcentaje. Si no llega, los conserva.
        const resultado=await pool.query(`UPDATE productos SET cantidad=COALESCE($1,cantidad),
            decisionpromocion=COALESCE($2,decisionpromocion),
            tipopromocion=CASE WHEN $2::text IS NULL THEN tipopromocion ELSE $3 END,
            porcentaje=CASE WHEN $2::text IS NULL THEN porcentaje ELSE $4 END
            WHERE id=$5
            RETURNING id, nombre AS "Nombre", cantidad AS "Cantidad", precionormal::float AS "PrecioNormal", vencimiento::text AS "Vencimiento", decisionpromocion AS "decisionPromocion", tipopromocion AS "tipoPromocion", porcentaje`,[cantidad ?? null, decision ?? null, tipoPromocion ?? null, porcentaje ?? null, id])
        
        if(resultado.rows.length===0){
            return res.status(404).json({ error: "Producto no encontrado" });
        }
        
        return res.status(200).json(resultado.rows[0])
        
    }catch(error){
        console.log(error)
        if (error.code === "23514" || error.code === "22003") {
            return res.status(400).json({ error: "Algún dato está fuera de los límites permitidos." })
        }
        return res.status(500).json({error: "Error en el servidor"})
    }
})

servidor.delete("/productos/:id", async (req, res) => {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "El ID no es válido." });
    }

    try {
        const resultado = await pool.query("DELETE FROM productos WHERE id = $1", [id])

        if (resultado.rowCount === 0) {
            return res.status(404).json({ error: "Producto no encontrado." });
        }

        return res.status(204).end();

    } catch (error) {
        console.log(error)
        return res.status(500).json({ error: "Error en el servidor" })
    }
})

servidor.put("/productos/:id",async(req,res)=>{
    const id=Number(req.params.id)

    if(!Number.isInteger(id)||id<=0){
        return res.status(400).json({
            error:"Id invalido para el put"
        })
    }

    const { Nombre, Cantidad, PrecioNormal, Vencimiento} = req.body ?? {};

    if (typeof Nombre !== "string" || Nombre.trim() === "") {
        return res.status(400).json({ error: "Escribe el nombre del producto." });
    }

    if (!Number.isInteger(Cantidad) || Cantidad < 1) {
        return res.status(400).json({ error: "La cantidad debe ser un entero positivo." });
    }

    if (!Number.isFinite(PrecioNormal) || PrecioNormal <= 0) {
        return res.status(400).json({ error: "El precio debe ser un número mayor que cero." });
    }

    // Comprueba el formato y que la fecha exista en el calendario.
    const fecha = new Date(`${Vencimiento}T00:00:00.000Z`);

    if (
        typeof Vencimiento !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(Vencimiento) ||
        Number.isNaN(fecha.getTime()) ||
        fecha.toISOString().slice(0, 10) !== Vencimiento
    ) {
        return res.status(400).json({ error: "Ingresa una fecha válida en formato AAAA-MM-DD." });
    }
    try{
        const resultado=await pool.query(`UPDATE productos SET nombre=$1, cantidad=$2, precionormal=$3, vencimiento=$4 WHERE id=$5
            RETURNING id, nombre AS "Nombre", cantidad AS "Cantidad", precionormal::float AS "PrecioNormal", vencimiento::text AS "Vencimiento", decisionpromocion AS "decisionPromocion", tipopromocion AS "tipoPromocion", porcentaje`,
            [Nombre.trim(),Cantidad,PrecioNormal,Vencimiento,id]
        )

        if(resultado.rows.length===0){
            return res.status(404).json({ error: "Producto no encontrado" });
        }

        return res.status(200).json(resultado.rows[0]);
    }
    catch(error){
        console.log(error)
        if (error.code === "23514" || error.code === "22003") {//23514: CHECK , 22003: número fuera de rango
            return res.status(400).json({ error: "Algún dato está fuera de los límites permitidos." })
        }
        return res.status(500).json({error: "Error en el servidor"})
    }

})

/*servidor.get("/",(req,res)=>{
    return res.status(200).json({
        mensaje: "Bienvenido a la API de RescateStock"
    });
})*/

servidor.get("/productos", async(req,res)=>{
    try{
        const resultado=await pool.query(`SELECT id,
            nombre AS "Nombre",
            cantidad AS "Cantidad",
            precionormal::float AS "PrecioNormal",
            vencimiento::text AS "Vencimiento",
            decisionpromocion AS "decisionPromocion",
            tipopromocion AS "tipoPromocion",
            porcentaje
        FROM productos
        ORDER BY vencimiento;`)
        return res.status(200).json(resultado.rows)
    }catch(error){
        console.log(error)
        return res.status(500).json({error:"Error en el servidor"})
    }
})


servidor.get("/productos/:id", async(req,res)=>{
    const id=Number(req.params.id)

    if(id<=0||!Number.isInteger(id)){
        return res.status(400).json({
            error: "El ID debe ser un entero mayor que cero"
        })
    }

    try{
        const resultado=await pool.query(`SELECT id,
            nombre AS "Nombre",
            cantidad AS "Cantidad",
            precionormal::float AS "PrecioNormal",
            vencimiento::text AS "Vencimiento",
            decisionpromocion AS "decisionPromocion",
            tipopromocion AS "tipoPromocion",
            porcentaje
        FROM productos WHERE id=$1`,[id])
    
        if(resultado.rows.length===0){
            return res.status(404).json({
                error: "Producto no encontrado"
            })
        }

        return res.status(200).json(resultado.rows[0])
    }
    catch(error){
        console.log(error)
        return res.status(500).json({error: "Error en el servidor"})
    }

})

servidor.get("/prueba-servidor", (req, res) => {
    return res.json({
        mensaje: "RescateStock: versión actual"
    });
});

servidor.use((req,res)=>{
    return res.status(404).json({
        error:"Ruta no encontrada"
    })
})

const puerto= process.env.PORT || 3000

servidor.listen(puerto,()=>{
    console.log("¡Servidor listo en el puerto: " + puerto+ "!")
})

