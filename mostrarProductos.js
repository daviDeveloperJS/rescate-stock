import { descuento_ahorro } from "./calcularDescuento.js";
import { calcularDias } from "./calcularDias.js";
import { determinarUrgencia } from "./determinarUrgencia.js";
import { recomendarPromocion } from "./recomendarPromocion.js";

const division_productos = document.querySelector("#lista_productos");

export async function cargarProductos() {
    try{
        const peticion=await fetch("/productos",{
            method:"GET",
            headers: {"Content-Type":"application/json"}
        })
        const datos=await peticion.json()

        if(!peticion.ok){
            throw new Error("No pudimos obtener la peticion satisfactoriamente")
        }
        datos.forEach((producto) => {
            producto.diasRestantes = calcularDias(producto.Vencimiento);

            producto.Urgencia = determinarUrgencia(producto.diasRestantes);

            producto.promocionOriginal=recomendarPromocion(
                producto.diasRestantes,
                producto.Cantidad
            );

            producto.Promocion=producto.promocionOriginal
 
            if(producto.decisionPromocion==="modificada"&&producto.Promocion.tipo!=="vencido"){
                producto.Promocion={
                    tipo:"descuento",
                    porcentaje: producto.porcentaje,
                    descripcion: producto.porcentaje + " % de descuento"
                }
            }

            if(producto.decisionPromocion==="aceptada"&&(producto.tipoPromocion==="2x1"||producto.tipoPromocion==="descuento")
                &&producto.Promocion.tipo!=="vencido"){
                let descripcion;
                if(producto.tipoPromocion==="2x1"){
                    descripcion="Promoción 2x1"
                }else{
                    descripcion="Descuento del "+producto.porcentaje+" %"
                }

                producto.Promocion={
                    tipo: producto.tipoPromocion,
                    porcentaje: producto.porcentaje,
                    descripcion: descripcion
                }
            }

            if(producto.decisionPromocion==="aceptada"&&producto.tipoPromocion===null){
                producto.decisionPromocion=null
            }

            if(producto.decisionPromocion==="mantenida"&&producto.Promocion.tipo!=="vencido"){
                producto.Promocion={
                    tipo:"ninguna",
                    porcentaje: producto.porcentaje,
                    descripcion: producto.porcentaje + " % de descuento"
                }
            }

            producto.ahorroDescuento = descuento_ahorro(
                producto.Promocion,
                producto.PrecioNormal
            );

            
        });


        console.count("Listado recibido");
        console.table(datos, ["id", "Nombre", "Cantidad", "PrecioNormal", "Vencimiento"]);
        
        mostrarProductos(datos)

    }catch(error){
        console.log( error.message)
    }
}

async function actualizarCantidad(id,cantidad,){
    try{
        const peticion=await fetch("/productos/"+id,{
            method:"PATCH",
            headers:{"Content-Type":"application/json"},
            body: JSON.stringify({
                Cantidad: cantidad
            })
        })

        const respuesta=await peticion.json()

        if(!peticion.ok){
            throw new Error(
                "Estado " + peticion.status + ": " + respuesta.error
            );
        }
        console.log("Cantidad modificada: "+cantidad)
        await cargarProductos()

    }catch(error){
        console.log(error.message)
    }
}

async function eliminarProducto(id){
    try{
        const peticion=await fetch("/productos/"+id,{
            method: "DELETE"
        })

        if (!peticion.ok) {
            const datos = await peticion.json();
            throw new Error(datos.error || "No se pudo eliminar el producto.");
        }

        // El DELETE devuelve 204, sin cuerpo. El GET trae la lista nueva.
        await cargarProductos();

    }catch(error){
        console.log(error.message)
    }
}

async function actualizarCantidadyNombre(id, cantidad, producto, precioNormal, vencimiento){
    try {
        // La barra separa la ruta del ID: /pedidos/1
        const peticion = await fetch("/productos/" + id, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                Nombre: producto,
                Cantidad: cantidad,
                PrecioNormal: precioNormal,
                Vencimiento: vencimiento,
            })
        });

        const datos = await peticion.json();

        if (!peticion.ok) {
            
            throw new Error(datos.error || "No se pudo actualizar el pedido.");
        }

        await cargarProductos()

    } catch (error) {
        console.log(error.message)
    }
}
// await actualizarCantidadyNombre(1, 7, "Pan de avena", 10, "2026-11-28");

// tipoPromocion y porcentaje solo se envían al aceptar.
// Si no se pasan, quedan undefined y JSON.stringify los omite.
async function guardarDecisionPromocion(id,decicionTomada,tipoPromocion,porcentaje){
    try{
        const peticion=await fetch("/productos/"+id,{
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                decisionPromocion:decicionTomada,
                tipoPromocion: tipoPromocion,
                porcentaje: porcentaje
            })
        })

        const respuesta=await peticion.json()

        if(!peticion.ok){
            throw new Error(
                "Estado " + peticion.status + ": " + respuesta.error
            );
        }
        
        await cargarProductos()

    }catch(error){
        console.log(error.message)
    }

}

async function modificarPromocion(id,decicionTomada,porcentaje){
    try{
        const peticion=await fetch("/productos/"+id,{
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                decisionPromocion:decicionTomada,
                porcentaje: porcentaje
            })
        })

        const respuesta=await peticion.json()

        if(!peticion.ok){
            throw new Error(
                "Estado " + peticion.status + ": " + respuesta.error
            );
        }
        
        await cargarProductos()

    }catch(error){
        console.log(error.message)
    }
}

export function mostrarProductos(arrayProductos) {
    division_productos.textContent = "";

    const arreglo_ordenado_copia = [...arrayProductos].sort((a, b) => {
        return a.diasRestantes - b.diasRestantes;
    });

    arreglo_ordenado_copia.forEach((e) => {
        const div_div_productos = document.createElement("div");
        const nombre = document.createElement("h2");
        const cantidad = document.createElement("p");
        //input cantidad
        const inputCantidad=document.createElement("input")
        inputCantidad.value=e.Cantidad
        //
        const PrecioNormal = document.createElement("p");
        const vencimiento = document.createElement("p");
        const parrafo_dias_vencimiento = document.createElement("p");
        const urgencia_vencimiento = document.createElement("p");
        const recomendacion = document.createElement("p");
        const promocionAplicada = document.createElement("p");
        const precioFinalCalculo = document.createElement("p");
        const descuentoAhorrado = document.createElement("p");
        const mensaje_2x1 = document.createElement("p");
        //boton para el patch
        const btn_editarCantidad=document.createElement("button")
        //
        const btn_revisarPromocion = document.createElement("button");
        const btn_aceptarPromocion = document.createElement("button");
        const btn_modificarPromocion = document.createElement("button");
        const btn_mantenerPrecio = document.createElement("button");
        const botonEliminar=document.createElement("button")

        nombre.textContent = "Nombre: " + e.Nombre;
        cantidad.textContent = "Cantidad: " + e.Cantidad;

        //agregamos el boton al costado de cantidad
        btn_editarCantidad.textContent="Editar Cantidad"

        btn_editarCantidad.addEventListener("click",async()=>{
            const cantidadInput=Number(inputCantidad.value)
            console.log("ID: "+e.id+"Cantidad:"+cantidadInput)
            await actualizarCantidad(e.id,cantidadInput)
        })

        PrecioNormal.textContent =
            "Precio Normal S/: " + e.PrecioNormal.toFixed(2);

        vencimiento.textContent = "Vencimiento: " + e.Vencimiento;

        parrafo_dias_vencimiento.textContent =
            "Días restantes para su vencimiento: " + e.diasRestantes;

        urgencia_vencimiento.textContent =
            "Urgencia clasificada: " + e.Urgencia;


        if(e.Promocion.tipo==="vencido"){
                recomendacion.textContent = "Producto vencido!"

                botonEliminar.textContent="Eliminar Producto"

                botonEliminar.addEventListener("click",async()=>{
                    await eliminarProducto(e.id)
                })

                div_div_productos.append(nombre,cantidad,PrecioNormal,vencimiento,parrafo_dias_vencimiento,urgencia_vencimiento,recomendacion,botonEliminar)

                return division_productos.appendChild(div_div_productos)
            }
        // Recupera los mensajes según la decisión guardada.
        if (
            e.decisionPromocion === "aceptada" ||
            e.decisionPromocion === "modificada"
        ) {
            recomendacion.textContent = "Decisión: "+ e.decisionPromocion;
            promocionAplicada.textContent =
                "Promoción aplicada: " + e.Promocion.descripcion;
            if (e.Promocion.tipo === "2x1") {
                precioFinalCalculo.textContent =
                    "Precio aprobado por 2 unidades: S/ " +
                    e.ahorroDescuento.precioFinalProducto.toFixed(2);

                descuentoAhorrado.textContent =
                    "Ahorro por 2 unidades: S/ " +
                    e.ahorroDescuento.Descuento.toFixed(2);

                mensaje_2x1.textContent =
                    "2x1 aplicado: llevas 2 y pagas 1";
            } else {
                precioFinalCalculo.textContent =
                    "Precio aprobado por unidad: S/ " +
                    e.ahorroDescuento.precioFinalProducto.toFixed(2);

                descuentoAhorrado.textContent =
                    "Ahorro por unidad: S/ " +
                    e.ahorroDescuento.Descuento.toFixed(2);
            }
        } else if (e.decisionPromocion === "mantenida") {
            // Recupera la decisión de mantener el precio.
            recomendacion.textContent =
                "Decisión: mantener precio original";

            promocionAplicada.textContent =
                "Promoción aplicada: ninguna";

            precioFinalCalculo.textContent =
                "Precio final por unidad: S/ " +
                e.PrecioNormal.toFixed(2);

            descuentoAhorrado.textContent =
                "Descuento aplicado: S/ 0.00";
        } else {
            // Producto sin decisión: muestra la sugerencia.
            if (e.Promocion.tipo === "2x1") {
                precioFinalCalculo.textContent =
                    "Precio sugerido por 2 unidades: S/ " +
                    e.ahorroDescuento.precioFinalProducto.toFixed(2);

                mensaje_2x1.textContent =
                    "2x1 sugerido: llevas 2 y pagas 1";

                descuentoAhorrado.textContent =
                    "Ahorro sugerido por 2 unidades: S/ " +
                    e.ahorroDescuento.Descuento.toFixed(2);
            } else {
                precioFinalCalculo.textContent =
                    "Precio sugerido por unidad: S/ " +
                    e.ahorroDescuento.precioFinalProducto.toFixed(2);

                descuentoAhorrado.textContent =
                    "Ahorro sugerido por unidad: S/ " +
                    e.ahorroDescuento.Descuento.toFixed(2);
            }
        }

        
        botonEliminar.textContent="Eliminar Producto"
        botonEliminar.addEventListener("click",async()=>{
            await eliminarProducto(e.id)
        })

        const opciones_recomendacion = document.createElement("div");
        opciones_recomendacion.className = "opciones-recomendacion";

        // Texto del botón que faltaba en la última versión.
        btn_revisarPromocion.textContent = "Revisar promoción";

        btn_revisarPromocion.addEventListener("click", () => {
            opciones_recomendacion.appendChild(btn_aceptarPromocion);
            opciones_recomendacion.appendChild(btn_modificarPromocion);
            opciones_recomendacion.appendChild(btn_mantenerPrecio);

            btn_aceptarPromocion.textContent = "¿Aceptar promoción?";
            btn_modificarPromocion.textContent = "¿Modificar promoción?";
            btn_mantenerPrecio.textContent = "Mantener precio original";
        });

        btn_aceptarPromocion.addEventListener("click", async(m) => {
            // Un 2x1 no tiene porcentaje, solo se envía si es un descuento.
            let porcentajeAceptado;
            if (e.promocionOriginal.tipo === "descuento") {
                porcentajeAceptado = e.e.promocionOriginal.porcentaje; 
            }   

            await guardarDecisionPromocion(e.id, "aceptada", e.promocionOriginal.tipo, porcentajeAceptado);

            btn_revisarPromocion.remove();
            btn_aceptarPromocion.remove();
            btn_modificarPromocion.remove();
            btn_mantenerPrecio.remove();
            label_modificar.remove();
            input_modificar.remove();

            // El mensaje del 2x1 se conserva y cambia de texto.
            if (e.Promocion.tipo === "2x1") {
                nombre.textContent = "Nombre: " + e.Nombre;
                cantidad.textContent = "Cantidad: " + e.Cantidad;

                PrecioNormal.textContent =
                    "Precio Normal S/: " + e.PrecioNormal.toFixed(2);

                vencimiento.textContent =
                    "Vencimiento: " + e.Vencimiento;

                parrafo_dias_vencimiento.textContent =
                    "Días restantes para su vencimiento: " +
                    e.diasRestantes;

                urgencia_vencimiento.textContent =
                    "Urgencia clasificada: " + e.Urgencia;

                recomendacion.textContent =
                    "Recomendación original: " +
                    e.Promocion.descripcion;

                promocionAplicada.textContent =
                    "Promoción aplicada: " + e.Promocion.descripcion;

                precioFinalCalculo.textContent =
                    "Precio aprobado por 2 unidades: S/ " +
                    e.ahorroDescuento.precioFinalProducto.toFixed(2);

                descuentoAhorrado.textContent =
                    "Ahorro por 2 unidades: S/ " +
                    e.ahorroDescuento.Descuento.toFixed(2);

                mensaje_2x1.textContent =
                    "2x1 aplicado: llevas 2 y pagas 1";
            } else {
                nombre.textContent = "Nombre: " + e.Nombre;
                cantidad.textContent = "Cantidad: " + e.Cantidad;

                PrecioNormal.textContent =
                    "Precio Normal S/: " + e.PrecioNormal.toFixed(2);

                vencimiento.textContent =
                    "Vencimiento: " + e.Vencimiento;

                parrafo_dias_vencimiento.textContent =
                    "Días restantes para su vencimiento: " +
                    e.diasRestantes;

                urgencia_vencimiento.textContent =
                    "Urgencia clasificada: " + e.Urgencia;

                recomendacion.textContent =
                    "Recomendación original: " +
                    e.Promocion.descripcion;

                promocionAplicada.textContent =
                    "Promoción aplicada: " + e.Promocion.descripcion;

                precioFinalCalculo.textContent =
                    "Precio aprobado: S/ " +
                    e.ahorroDescuento.precioFinalProducto.toFixed(2);

                descuentoAhorrado.textContent =
                    "Ahorrado S/: " +
                    e.ahorroDescuento.Descuento.toFixed(2);
            }
        });

        // Se crean una sola vez por tarjeta, fuera de los clics.
        const label_modificar = document.createElement("label");
        const input_modificar = document.createElement("input");
        const btn_aplicarModificacion = document.createElement("button");
        const parrafo_modificar = document.createElement("p");

        btn_modificarPromocion.addEventListener("click", async(m) => {
            
            btn_aplicarModificacion.textContent = "Aplicar descuento";

            btn_revisarPromocion.remove();
            btn_aceptarPromocion.remove();
            btn_modificarPromocion.remove();
            btn_mantenerPrecio.remove();

            label_modificar.appendChild(input_modificar);
            div_div_productos.appendChild(label_modificar);
            div_div_productos.appendChild(btn_aplicarModificacion);
        });

        // Evento separado: se registra una sola vez por tarjeta.
        btn_aplicarModificacion.addEventListener("click", async() => {
            const numero_modificar = Number(input_modificar.value);
            
            btn_revisarPromocion.remove();
            btn_aceptarPromocion.remove();
            btn_modificarPromocion.remove();
            btn_mantenerPrecio.remove();

            if (
                !Number.isInteger(numero_modificar) ||
                numero_modificar <= 0 ||
                numero_modificar > 99
            ) {
                parrafo_modificar.textContent = "Ingrese un numero valido!";
                div_div_productos.appendChild(parrafo_modificar);
            } else {
                e.decisionPromocion = "modificada";
                await modificarPromocion(e.id,"modificada",numero_modificar)

                parrafo_modificar.textContent = "";
                label_modificar.remove();
                input_modificar.remove();
                btn_aplicarModificacion.remove();

                mensaje_2x1.remove();
                e.Promocion.porcentaje = numero_modificar;

                if (e.Promocion.tipo === "2x1") {
                    btn_modificarPromocion.textContent =
                        "Aplicar descuento!!!";

                    e.Promocion.tipo = "descuento";

                    nombre.textContent = "Nombre: " + e.Nombre;
                    cantidad.textContent = "Cantidad: " + e.Cantidad;

                    PrecioNormal.textContent =
                        "Precio Normal S/: " + e.PrecioNormal.toFixed(2);

                    vencimiento.textContent =
                        "Vencimiento: " + e.Vencimiento;

                    parrafo_dias_vencimiento.textContent =
                        "Días restantes para su vencimiento: " +
                        e.diasRestantes;

                    urgencia_vencimiento.textContent =
                        "Urgencia clasificada: " + e.Urgencia;

                    recomendacion.textContent =
                        "Recomendación original: " +
                        e.Promocion.descripcion;

                    e.Promocion.descripcion =
                        "Descuento del " + numero_modificar + "%";

                    promocionAplicada.textContent =
                        "Promoción aplicada: " + e.Promocion.descripcion;

                    e.ahorroDescuento = descuento_ahorro(
                        e.Promocion,
                        e.PrecioNormal
                    );

                    precioFinalCalculo.textContent =
                        "Precio aprobado: S/ " +
                        e.ahorroDescuento.precioFinalProducto.toFixed(2);

                    descuentoAhorrado.textContent =
                        "Ahorrado S/: " +
                        e.ahorroDescuento.Descuento.toFixed(2);
                } else {
                    nombre.textContent = "Nombre: " + e.Nombre;
                    cantidad.textContent = "Cantidad: " + e.Cantidad;

                    e.Promocion.tipo = "descuento";

                    PrecioNormal.textContent =
                        "Precio Normal S/: " + e.PrecioNormal.toFixed(2);

                    vencimiento.textContent =
                        "Vencimiento: " + e.Vencimiento;

                    parrafo_dias_vencimiento.textContent =
                        "Días restantes para su vencimiento: " +
                        e.diasRestantes;

                    urgencia_vencimiento.textContent =
                        "Urgencia clasificada: " + e.Urgencia;

                    recomendacion.textContent =
                        "Recomendación original: " +
                        e.Promocion.descripcion;

                    e.Promocion.descripcion =
                        "Descuento del " + numero_modificar + "%";

                    promocionAplicada.textContent =
                        "Promoción aplicada: " + e.Promocion.descripcion;

                    e.ahorroDescuento = descuento_ahorro(
                        e.Promocion,
                        e.PrecioNormal
                    );

                    precioFinalCalculo.textContent =
                        "Precio aprobado: S/ " +
                        e.ahorroDescuento.precioFinalProducto.toFixed(2);

                    descuentoAhorrado.textContent =
                        "Ahorrado S/: " +
                        e.ahorroDescuento.Descuento.toFixed(2);
                }
            }
        });

        btn_mantenerPrecio.addEventListener("click", async(m) => {
            const parrafoPrecioMantenido = document.createElement("p");
            await guardarDecisionPromocion(e.id,"mantenida")

            btn_revisarPromocion.remove();
            btn_aceptarPromocion.remove();
            btn_modificarPromocion.remove();
            btn_mantenerPrecio.remove();

            mensaje_2x1.remove();
            e.decisionPromocion = "mantenida";

            nombre.textContent = "Nombre: " + e.Nombre;
            cantidad.textContent = "Cantidad: " + e.Cantidad;

            PrecioNormal.textContent =
                "Precio Normal S/: " + e.PrecioNormal.toFixed(2);

            vencimiento.textContent = "Vencimiento: " + e.Vencimiento;

            parrafo_dias_vencimiento.textContent =
                "Días restantes para su vencimiento: " + e.diasRestantes;

            urgencia_vencimiento.textContent =
                "Urgencia clasificada: " + e.Urgencia;

            e.Promocion.tipo = "ninguna";
            e.Promocion.porcentaje = 0;
            e.Promocion.descripcion = "Sin promoción";

            recomendacion.textContent =
                "Promoción aplicada: " + e.Promocion.tipo;

            e.ahorroDescuento = descuento_ahorro(
                e.Promocion,
                e.PrecioNormal
            );

            descuentoAhorrado.textContent =
                "Descuento aplicado: " + e.ahorroDescuento.Descuento;

            precioFinalCalculo.textContent =
                "Precio final: S/ " + e.PrecioNormal.toFixed(2);

            parrafoPrecioMantenido.textContent =
                "Precio original implementado!";

            div_div_productos.appendChild(parrafoPrecioMantenido);
        });

        // Este bloque determina el orden de la tarjeta.
        div_div_productos.appendChild(nombre);
        div_div_productos.appendChild(cantidad);
        //
        div_div_productos.appendChild(btn_editarCantidad)
        div_div_productos.appendChild(inputCantidad)
        //
        div_div_productos.appendChild(PrecioNormal);
        div_div_productos.appendChild(vencimiento);
        div_div_productos.appendChild(parrafo_dias_vencimiento);
        div_div_productos.appendChild(urgencia_vencimiento);
        div_div_productos.appendChild(recomendacion);
        div_div_productos.appendChild(promocionAplicada);
        div_div_productos.appendChild(precioFinalCalculo);
        

        // El mensaje del 2x1 se agrega una sola vez,
        // después del precio.
        if (e.Promocion.tipo === "2x1") {
            div_div_productos.appendChild(mensaje_2x1);
        }

        div_div_productos.appendChild(descuentoAhorrado);
        div_div_productos.appendChild(botonEliminar)

        // Revisar solo aparece cuando no hay una decisión final.
        if (
            e.decisionPromocion !== "aceptada" &&
            e.decisionPromocion !== "aplicada" &&
            e.decisionPromocion !== "mantenida" &&
            e.Promocion.tipo !== "ninguna"
        ) {
            div_div_productos.appendChild(btn_revisarPromocion);
        }

        div_div_productos.appendChild(opciones_recomendacion);
        division_productos.appendChild(div_div_productos);
    });
}
cargarProductos()