/* Creación de clase */
class Alumno {
    constructor(nombre, edad, nota) {
        this.nombre = nombre;
        this.edad=edad;
        this.nota=nota;
    }
    aprobado() {
        return this.nota>=5;
    }
    mostrarDatos(){
        return `${this.nombre} (${this.edad} años) - Nota: ${this.nota}`;
    }
}

// creamos array vacío
let alumnos = [];


// referencias al DOM
const formulario = document.getElementById("formAlumno");
const tabla = document.getElementById("tablaAlumnos");
const media = document.getElementById("media");

cargarAlumnos();

formulario.addEventListener("submit", (event) => {
    event.preventDefault(); /* evita envío al servidor y reset de campos */

    const nombre = document.getElementById("nombre").value.trim();
    const edad = document.getElementById("edad").value;
    const nota = document.getElementById("nota").value;
    if ( !nombre || Number(edad) < 1 || Number(edad) >120 || 
        !Number.isFinite(Number(nota)) || !Number.isFinite(Number(edad))) {
            alert("Hay valores no válidos");
            return;
    }
    const alumno = new Alumno(nombre,edad,nota);
    alumnos.push(alumno);

    mostrarAlumnos();
    guardarAlumnos();

    formulario.reset();
});

function mostrarAlumnos() {
    tabla.replaceChildren(); /* reemplaza elementos hijo por nada.
                                Los borra */
    alumnos.forEach((alumno,indi) => {
        const fila=document.createElement("tr");
        const celdaNombre=document.createElement("td");
        celdaNombre.textContent=alumno.nombre;
        const celdaEdad=document.createElement("td");
        celdaEdad.textContent=alumno.edad;
        const celdaNota=document.createElement("td");
        celdaNota.textContent=alumno.nota;
        const celdaResultado=document.createElement("td");
        if (alumno.aprobado()) {
            celdaResultado.textContent="Aprobado";
            celdaResultado.className="aprobado"; /* sobreescribe el atributo class */
        } else {
            celdaResultado.textContent="Suspenso";
            celdaResultado.className="suspenso";
        }
        const celdaAccion=document.createElement("td");
        const boton=document.createElement("button");
        boton.textContent="Eliminar";
        boton.className="eliminar";
        boton.dataset.indice=indi; /* crea el atributo data-indice
                                        con el valor indi */
        celdaAccion.appendChild(boton);
        fila.append(celdaNombre,celdaEdad,celdaNota,
                    celdaResultado,celdaAccion); /* añade varios hijos */
        tabla.appendChild(fila); /* añade un hijo */
    });
    calcularMedia();
}

/* al ser callback de un evento, le llega como parámetro el evento */
function borrarAlumno(e){
    /* classList devuelve una lista de todas las clases del elemento */
    /* métodos de classList: contains, add, remove, toggle, replace */
    if ( e.target.classList.contains("eliminar")) {
        const indice = Number(e.target.dataset.indice);
        alumnos.splice(indice,1); /* borra del array el elemento clickado */
        mostrarAlumnos();
        guardarAlumnos();
    }
}

tabla.addEventListener("click",borrarAlumno);
/* Borrar alumno con la función en el Listener */
//tabla.addEventListener("click", function(e){
    /* classList devuelve una lista de todas las clases del elemento */
    /* métodos de classList: contains, add, remove, toggle, replace */
  //  if ( e.target.classList.contains("eliminar")) {
    //    const indice = Number(e.target.dataset.indice);
      //  alumnos.splice(indice,1); /* borra del array el elemento clickado */
        //mostrarAlumnos();
        //guardarAlumnos();
    //}
//});

/* calcular la nota media */
function calcularMedia() {
    if ( alumnos.length === 0 ) {
        media.textContent = "Nota media: --";
        return;
    }
    let suma = 0;
    alumnos.forEach(alumno => { suma += Number(alumno.nota); });
    const resultado = suma / alumnos.length;
    media.textContent = `Nota media: ${resultado.toFixed(2)}`;
}

/* localStorage */
function guardarAlumnos() {
    localStorage.setItem("alumnos", JSON.stringify(alumnos));
}

function cargarAlumnos() {
    const datos = localStorage.getItem("alumnos");
    if ( datos!== null) {
        const alumnosGuardados = JSON.parse(datos);
        alumnos=alumnosGuardados.map(a => 
                        new Alumno(a.nombre,a.edad,a.nota));
    }
    mostrarAlumnos();
}