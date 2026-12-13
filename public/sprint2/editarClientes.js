/**
 * RESUMEN: El código de la pantalla "Modificar cliente": muestra los datos del cliente elegido, los valida y los manda al back con comun.js. Lo activan los botones de editarClientes.html.
 *
 * ARCHIVO: public/sprint2/editarClientes.js   (2do SPRINT)
 * HISTORIA: Modificar cliente
 *
 * RECORRIDO DE "MODIFICAR CLIENTE" (lo que pregunta la profe en la defensa):
 *   1. Interfaz ............ editarClientes.html (lista para elegir + formulario)
 *   2. Botón OK ............ PantallaEditarClientes.modificarCliente()   (este archivo)
 *   3. Valida campos ....... ValidadorEditarCliente.validar()              (este archivo)
 *   4. Front → back ........ conexion.enviar('PUT', '/clientes/' + id)     (comun.js)
 *   5. Recibe en el back ... app.put('/api/clientes/:id')                  (server.js)
 *   6. Lógica .............. ControlEditarClientes.modificar()             (back/sprint2)
 *   7. Guarda .............. ArchivoJsonEditable.modificar()               (back/sprint2)
 *   8. Base de datos ....... Upstash Redis, lista "clientes"
 */

// Clase que valida los campos ANTES de enviarlos al back (mismas reglas que al crear el cliente)
class ValidadorEditarCliente {

  // Devuelve una lista de errores. Si la lista está vacía, los datos son válidos.
  validar(datos) {
    const errores = [];

    if (datos.cedula == '') {
      errores.push({ campo: 'cedula', mensaje: 'La cédula es obligatoria' });
    } else if (isNaN(datos.cedula)) {   // isNaN = "no es un número"
      errores.push({ campo: 'cedula', mensaje: 'La cédula solo debe tener números' });
    }

    if (datos.nombre == '') {
      errores.push({ campo: 'nombre', mensaje: 'El nombre es obligatorio' });
    }

    if (datos.apellido == '') {
      errores.push({ campo: 'apellido', mensaje: 'El apellido es obligatorio' });
    }

    if (datos.telefono == '') {
      errores.push({ campo: 'telefono', mensaje: 'El teléfono es obligatorio' });
    } else if (isNaN(datos.telefono)) {
      errores.push({ campo: 'telefono', mensaje: 'El teléfono solo debe tener números' });
    }

    if (datos.correo != '' && !datos.correo.includes('@')) {
      errores.push({ campo: 'correo', mensaje: 'El correo no es válido' });
    }

    return errores;
  }
}


// Clase de la pantalla: tiene los métodos que llaman los botones de editarClientes.html
class PantallaEditarClientes {

  constructor() {
    this.listaClientes = [];   // los clientes que se muestran en la lista
    this.clienteElegido = null; // el cliente que se está modificando
  }

  // Pide los clientes al back y los pone en la lista para elegir
  async cargarClientes() {
    const respuesta = await conexion.enviar('GET', '/clientes?buscar=');
    this.listaClientes = respuesta.datos;

    const opciones = [];
    for (const cliente of this.listaClientes) {
      opciones.push({ valor: cliente.id, texto: cliente.cedula + ' - ' + cliente.nombre + ' ' + cliente.apellido });
    }
    ayudante.llenarSelect('selectCliente', opciones);
  }

  // Al elegir un cliente en la lista: busca sus datos y los muestra en el formulario
  elegirCliente() {
    const id = document.getElementById('selectCliente').value;

    this.clienteElegido = null;
    for (const cliente of this.listaClientes) {
      if (cliente.id == id) {
        this.clienteElegido = cliente;
      }
    }

    if (this.clienteElegido == null) {   // eligió "-- Seleccione --"
      ayudante.ocultarFormulario('seccionFormulario');
      return;
    }
    ayudante.mostrarFormulario('seccionFormulario', 'formulario');
    this.mostrarDatos(this.clienteElegido);
  }

  // Copia los datos del cliente en los campos del formulario (cada campo se llama igual que el dato)
  mostrarDatos(cliente) {
    const formulario = document.getElementById('formulario');
    for (const campo of formulario.elements) {
      if (campo.name != '') {
        campo.value = cliente[campo.name] || ''; // si el dato no existe, deja el campo vacío
      }
    }
  }

  // HU Modificar cliente: se ejecuta al presionar OK
  async modificarCliente() {
    const datos = ayudante.leerFormulario('formulario');

    // 1. Valida datos → si son inválidos, muestra el mensaje y no sigue
    const errores = new ValidadorEditarCliente().validar(datos);
    if (ayudante.mostrarErrores('formulario', errores) == false) {
      return;
    }

    // 2. Pide confirmación para guardar → si presiona Cancelar, no se guarda
    if (confirm('¿Desea guardar los cambios del cliente?') == false) {
      return;
    }

    // 3. Envía los datos al back (el back revisa la cédula y guarda los cambios)
    const respuesta = await conexion.enviar('PUT', '/clientes/' + this.clienteElegido.id, datos);
    alert(respuesta.mensaje); // "Cliente modificado con éxito" o el error

    if (respuesta.ok) {
      ayudante.ocultarFormulario('seccionFormulario');
      this.cargarClientes(); // vuelve a cargar la lista con los datos nuevos
    }
  }
}


// ---------- Al abrir la pantalla ----------
const pantalla = new PantallaEditarClientes(); // el objeto que usan los botones de editarClientes.html
sesion.exigirSesion(['secretaria']);           // regla: solo la secretaria modifica clientes
ayudante.dibujarEncabezado();
pantalla.cargarClientes();                     // llena la lista de clientes
