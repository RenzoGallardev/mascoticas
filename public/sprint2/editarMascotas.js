/**
 * RESUMEN: El código de la pantalla "Modificar / eliminar mascota": muestra los datos de la mascota elegida, los valida y los manda al back con comun.js. Lo activan los botones de editarMascotas.html.
 *
 * ARCHIVO: public/sprint2/editarMascotas.js   (2do SPRINT)
 * HISTORIAS: Modificar mascota y Eliminar mascota
 *
 * RECORRIDO DE "MODIFICAR MASCOTA":
 *   1. Interfaz ............ editarMascotas.html
 *   2. Botón OK ............ PantallaEditarMascotas.modificarMascota()   (este archivo)
 *   3. Valida campos ....... ValidadorEditarMascota.validar()             (este archivo)
 *   4. Front → back ........ conexion.enviar('PUT', '/mascotas/' + id)    (comun.js)
 *   5. Recibe en el back ... app.put('/api/mascotas/:id')                 (server.js)
 *   6. Lógica .............. ControlEditarMascotas.modificar()            (back/sprint2)
 *   7. Guarda .............. ArchivoJsonEditable.modificar()  →  Redis, lista "mascotas"
 *
 * RECORRIDO DE "ELIMINAR MASCOTA":
 *   1. Interfaz ............ editarMascotas.html
 *   2. Botón Eliminar ...... PantallaEditarMascotas.eliminarMascota()    (pide confirmación)
 *   3. Front → back ........ conexion.enviar('DELETE', '/mascotas/' + id)
 *   4. Recibe en el back ... app.delete('/api/mascotas/:id')              (server.js)
 *   5. Lógica .............. ControlEditarMascotas.eliminar()             (no puede tener citas ni notificaciones)
 *   6. Borra ............... ArchivoJsonEditable.eliminar()   →  Redis, lista "mascotas"
 */

class ValidadorEditarMascota {
  validar(datos) {
    const errores = [];
    if (datos.nombre == '') {
      errores.push({ campo: 'nombre', mensaje: 'El nombre es obligatorio' });
    }
    if (datos.especie == '') {
      errores.push({ campo: 'especie', mensaje: 'La especie es obligatoria' });
    }
    return errores;
  }
}


// Clase de la pantalla: tiene los métodos que llaman los botones de editarMascotas.html
class PantallaEditarMascotas {

  constructor() {
    this.listaMascotas = [];    // las mascotas que se muestran en la lista
    this.mascotaElegida = null; // la mascota que se está modificando o eliminando
  }

  // Pide las mascotas al back y las pone en la lista para elegir
  async cargarMascotas() {
    const respuesta = await conexion.enviar('GET', '/mascotas?buscar=&clienteId=');
    this.listaMascotas = respuesta.datos;

    const opciones = [];
    for (const mascota of this.listaMascotas) {
      opciones.push({ valor: mascota.id, texto: mascota.nombre + ' (' + mascota.especie + ') - dueño: ' + mascota.dueno });
    }
    ayudante.llenarSelect('selectMascota', opciones);
  }

  // Al elegir una mascota en la lista: busca sus datos y los muestra en el formulario
  elegirMascota() {
    const id = document.getElementById('selectMascota').value;

    this.mascotaElegida = null;
    for (const mascota of this.listaMascotas) {
      if (mascota.id == id) {
        this.mascotaElegida = mascota;
      }
    }

    if (this.mascotaElegida == null) {   // eligió "-- Seleccione --"
      ayudante.ocultarFormulario('seccionFormulario');
      return;
    }
    ayudante.mostrarFormulario('seccionFormulario', 'formulario');
    this.mostrarDatos(this.mascotaElegida);
  }

  // Copia los datos de la mascota en los campos del formulario (cada campo se llama igual que el dato)
  mostrarDatos(mascota) {
    const formulario = document.getElementById('formulario');
    for (const campo of formulario.elements) {
      if (campo.name != '') {
        campo.value = mascota[campo.name] || ''; // si el dato no existe, deja el campo vacío
      }
    }
    document.getElementById('textoDueno').value = mascota.dueno; // el dueño solo se muestra
  }

  // HU Modificar mascota: se ejecuta al presionar OK
  async modificarMascota() {
    const datos = ayudante.leerFormulario('formulario');

    const errores = new ValidadorEditarMascota().validar(datos);
    if (ayudante.mostrarErrores('formulario', errores) == false) {
      return;
    }

    if (confirm('¿Desea guardar los cambios de la mascota?') == false) {
      return;
    }

    const respuesta = await conexion.enviar('PUT', '/mascotas/' + this.mascotaElegida.id, datos);
    alert(respuesta.mensaje); // "Mascota modificada con éxito" o el error

    if (respuesta.ok) {
      ayudante.ocultarFormulario('seccionFormulario');
      this.cargarMascotas();
    }
  }

  // HU Eliminar mascota: se ejecuta al presionar Eliminar
  async eliminarMascota() {
    if (confirm('¿Desea eliminar a ' + this.mascotaElegida.nombre + '? Esta acción no se puede deshacer.') == false) {
      return;
    }

    // El back revisa que la mascota no tenga citas ni notificaciones antes de borrarla
    const respuesta = await conexion.enviar('DELETE', '/mascotas/' + this.mascotaElegida.id);
    alert(respuesta.mensaje); // "Mascota eliminada con éxito" o "No se puede eliminar: ..."

    if (respuesta.ok) {
      ayudante.ocultarFormulario('seccionFormulario');
      this.cargarMascotas();
    }
  }
}


// ---------- Al abrir la pantalla ----------
const pantalla = new PantallaEditarMascotas(); // el objeto que usan los botones de editarMascotas.html
sesion.exigirSesion(['secretaria']);           // regla: solo la secretaria modifica y elimina mascotas
ayudante.dibujarEncabezado();
pantalla.cargarMascotas();                     // llena la lista de mascotas
