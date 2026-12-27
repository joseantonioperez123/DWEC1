/* Creación de clase */
class Alumno {
    constructor(nombre, edad, nota, id=null) {
        this.nombre = nombre;
        this.edad = edad;
        this.nota = nota;
        this.id = id;
    }
    aprobado() {
        return this.nota >= 5;
    }
    mostrarDatos(){
        return `${this.nombre} (${this.edad} años) - Nota: ${this.nota}`;
    }
    toFirestore() {
        return {
            nombre: this.nombre,
            edad: this.edad,
            nota: this.nota
        };
    }
}

  // Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries
import { getFirestore, collection, addDoc, doc, getDocs, deleteDoc, updateDoc } from 
        "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

import { firebaseConfig } from "./config_firebase.js";
/* config_firebase.js en .gitignore para que no suba a GitHub público */
/*const firebaseConfig = {
    apiKey: "proporcionado por Firebase",
    authDomain: "proporcionado por Firebase",
    projectId: "proporcionado por Firebase",
    storageBucket: "proporcionado por Firebase",
    messagingSenderId: "proporcionado por Firebase",
    appId: "proporcionado por Firebase"
  };*/

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);

  const db = getFirestore(app);

//console.log(db);
// creamos array vacío
let alumnos = [];

// Índice del alumno que estamos modificando.
// null significa que estamos añadiendo uno nuevo.
let indiceEdicion = null;

// referencias al DOM
const formulario = document.getElementById("formAlumno");
const tabla = document.getElementById("tablaAlumnos");
const media = document.getElementById("media");
const buscador = document.getElementById("buscar");
const contador = document.getElementById("contador");
const ordenar = document.getElementById("ordenar");

cargarAlumnos();

buscador.addEventListener("input", mostrarAlumnos);
ordenar.addEventListener("change", mostrarAlumnos);

formulario.addEventListener("submit", async function(event) {
    event.preventDefault(); /* evita envío al servidor y reset de campos */
    const nombre = document.getElementById("nombre").value.trim();
    const edad = Number(document.getElementById("edad").value);
    const nota = Number(document.getElementById("nota").value);

    if (!nombre || edad < 1 || edad > 120 ||
        !Number.isFinite(edad) ||
        !Number.isFinite(nota) || nota < 0 || nota > 10) {
        alert("Introduce datos válidos");
        return;
    }

    if (indiceEdicion === null) {
        // Añadir un nuevo alumno
        const alumno = new Alumno(nombre, edad, nota);
        const alumnoObj = { nombre, edad, nota };
        // const referencia = await addDoc(collection(db, "alumnos"), { ...alumno });
        // const referencia = await addDoc(collection(db, "alumnos"), alumno.toFirestore());
        const referencia = await addDoc(collection(db,"alumnos"),alumnoObj);
        alumno.id = referencia.id;
        alumnos.push(alumno);
    } else {
        // Modificar un alumno existente
        console.log(alumnos[indiceEdicion].id);
        await updateDoc(doc(db,"alumnos",alumnos[indiceEdicion].id),{nota:nota});
        alumnos[indiceEdicion].nota = nota; // no creamos un objeto nuevo
        indiceEdicion = null;
        document.getElementById("btnGuardar").textContent = "Añadir alumno";
    }
    mostrarAlumnos();
    // guardarAlumnos(); //localStorage
    formulario.reset();
});

function mostrarAlumnos() {
    tabla.replaceChildren(); /* reemplaza elementos hijo por nada.
                                Los borra */
    // Obtener el texto de búsqueda
    const texto = buscador.value.toLowerCase().trim();

    // Filtrar alumnos por nombre
    let alumnosFiltrados = alumnos.filter(alumno =>
        alumno.nombre.toLowerCase().includes(texto)
    );

    // Ordenar los resultados
    if (ordenar.value === "asc") {
        alumnosFiltrados = alumnosFiltrados.toSorted(
            (a, b) => a.nota - b.nota
        );
    }

    if (ordenar.value === "desc") {
        alumnosFiltrados = alumnosFiltrados.toSorted(
            (a, b) => b.nota - a.nota
        );
    }

    // Actualizar contador
    if (texto === "") {
        contador.textContent = `Alumnos: ${alumnos.length}`;
    } else {
        contador.textContent =
            `Mostrando ${alumnosFiltrados.length} de ${alumnos.length} alumnos`;
    }

    // Mostrar mensaje si no hay resultados
    if (alumnosFiltrados.length === 0) {
        const fila = document.createElement("tr");
        const celda = document.createElement("td");
        celda.colSpan = 5;
        celda.textContent = "No se han encontrado alumnos";
        fila.appendChild(celda);
        tabla.appendChild(fila);
    }

    alumnosFiltrados.forEach(alumno => {
        // Mostrar los alumnos filtrados
        // Obtener la posición real en el array original
        const indi = alumnos.indexOf(alumno);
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
        const celdaAccion = document.createElement("td");
        // Botón modificar
        const botonModificar = document.createElement("button");
        botonModificar.textContent = "Modificar";
        botonModificar.className = "modificar";
        botonModificar.dataset.indice = indi; /* crea el atributo data-indice
                                        con el valor indi */
        // Botón eliminar
        const botonEliminar = document.createElement("button");
        botonEliminar.textContent = "Eliminar";
        botonEliminar.className = "eliminar";
        botonEliminar.dataset.indice = indi;
        celdaAccion.append(botonModificar, botonEliminar);
        fila.append(celdaNombre,celdaEdad,celdaNota,
                    celdaResultado,celdaAccion); /* añade varios hijos */
        tabla.appendChild(fila); /* añade un hijo */
    });
    calcularMedia();
}

tabla.addEventListener("click", async function(event) {
    const indice = Number(event.target.dataset.indice);
    // Modificar alumno
    if (event.target.classList.contains("modificar")) {
        const alumno = alumnos[indice];
        document.getElementById("nombre").value = alumno.nombre;
        document.getElementById("edad").value = alumno.edad;
        document.getElementById("nota").value = alumno.nota;
        indiceEdicion = indice;
        document.getElementById("btnGuardar").textContent = "Guardar cambios";
    }
    // Eliminar alumno
    if (event.target.classList.contains("eliminar")) {
        await deleteDoc(doc(db,"alumnos",alumnos[indice].id));
        alumnos.splice(indice, 1);
        // Si eliminamos el alumno que estábamos editando,
        // cancelamos la edición.
        if (indiceEdicion === indice) {
            indiceEdicion = null;
            formulario.reset();
            document.getElementById("btnGuardar").textContent = "Añadir alumno";
        } else if (indiceEdicion !== null && indiceEdicion > indice) {
            indiceEdicion--;
        }
        mostrarAlumnos();
        //guardarAlumnos();
    }
});

/* al ser callback de un evento, le llega como parámetro el evento */
/*function borrarAlumno(e)
tabla.addEventListener("click",borrarAlumno);*/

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
/*function guardarAlumnos() {
    localStorage.setItem("alumnos", JSON.stringify(alumnos));
}*/

/*function cargarAlumnos() {
    const datos = localStorage.getItem("alumnos");
    if ( datos!== null) {
        const alumnosGuardados = JSON.parse(datos);
        alumnos=alumnosGuardados.map(a => 
                        new Alumno(a.nombre,a.edad,a.nota));
    }
    mostrarAlumnos();
}*/
async function cargarAlumnos() {
    const misAlumnos = await getDocs(collection(db,"alumnos"));
    let listaAlumnos  = misAlumnos.docs;
    // para ver id y ref
    for (let doc of listaAlumnos) {
        console.log(doc.ref);
        console.log(`id=${doc.id}`);
    }
    alumnos = listaAlumnos.map(a=>new Alumno(a.data().nombre,
                            a.data().edad,a.data().nota,a.id));
    console.log(alumnos);
    mostrarAlumnos();
}