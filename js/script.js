const URL_API = "https://rickandmortyapi.com/api/character";

const contenedorLista = document.querySelector('#listaPersonajes');
const buscador = document.querySelector('#entradaBusqueda');
const formulario = document.querySelector('#formularioPersonaje');
const botonCrear = document.querySelector('#botonCrear');

let todosPersonajes = [];
let idEdicion = null;

const inicializarApp = async () => {
    const datosLocales = JSON.parse(localStorage.getItem('misPersonajes'));

    if (datosLocales && datosLocales.length > 0) {
        todosPersonajes = datosLocales;
    } else {
        try {
            const respuesta = await fetch(URL_API);
            const datos = await respuesta.json();
            todosPersonajes = datos.results;
            actualizarStorage();
        } catch (error) {
            if (contenedorLista) contenedorLista.innerHTML = "<p>Error al cargar.</p>";
        }
    }

    if (contenedorLista) {
        dibujarPersonajes(todosPersonajes);
        cargarEstadisticasExtra();
    }
};

//LEER
const dibujarPersonajes = (lista) => {
    if (!contenedorLista) return;

    contenedorLista.innerHTML = "";

    lista.forEach(personaje => {
        const tarjeta = document.createElement('div');
        tarjeta.classList.add('tarjeta-personaje');

        tarjeta.innerHTML = `
            <img src="${personaje.image}" alt="${personaje.name}" class="foto-perfil">
            <div class="informacion-basica">
                <h3><a href="detalle.html?id=${personaje.id}">${personaje.name}</a></h3>
                <p><strong>Especie:</strong> ${personaje.species}</p>
                <p><strong>Estado:</strong> ${personaje.status}</p>
                <p><strong>Género:</strong> ${personaje.gender}</p>
                <div class="boton-editar-eliminar">
                    <button class="boton-editar">Editar</button>
                    <button class="boton-borrar">Eliminar</button>
                </div>
            </div>
        `;

        tarjeta.querySelector('.boton-editar').addEventListener('click', () => prepararEdicion(personaje.id));
        tarjeta.querySelector('.boton-borrar').addEventListener('click', () => eliminarPersonaje(personaje.id));

        contenedorLista.appendChild(tarjeta);
    });
};

const actualizarStorage = () => {
    localStorage.setItem('misPersonajes', JSON.stringify(todosPersonajes));
};

//ELIMINAR 
const eliminarPersonaje = (id) => {
    if (confirm("¿Eliminar este espécimen?")) {
        todosPersonajes = todosPersonajes.filter(personaje => personaje.id !== id);
        actualizarStorage();
        dibujarPersonajes(todosPersonajes);
    }
};

//EDITAR
const prepararEdicion = (id) => {
    const personaje = todosPersonajes.find(personaje => personaje.id === id);
    if (personaje && formulario) {
        document.querySelector('#nuevoNombre').value = personaje.name;
        document.querySelector('#nuevaEspecie').value = personaje.species;
        document.querySelector('#nuevoGenero').value = personaje.gender;
        idEdicion = id;
        botonCrear.textContent = "Guardar Cambios";
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
};

//CREAR-ACTUALIZAR
if (formulario) {
    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        const nombre = document.querySelector('#nuevoNombre').value;
        const especie = document.querySelector('#nuevaEspecie').value;
        const genero = document.querySelector('#nuevoGenero').value;

        if (idEdicion) {//EDITAR
            const indice = todosPersonajes.findIndex(personaje => personaje.id === idEdicion);
            todosPersonajes[indice] = { ...todosPersonajes[indice], name: nombre, species: especie, gender: genero };
            idEdicion = null;
            botonCrear.textContent = "Generar Personaje";
        } else {//CREAR
            todosPersonajes.unshift({
                id: Date.now(),
                name: nombre,
                species: especie,
                gender: genero,
                status: "Desconocido",
                image: "https://rickandmortyapi.com/api/character/avatar/19.jpeg",
                origin: { name: "Desconocido" },
                location: { name: "Desconocido" }
            });
        }
        actualizarStorage();
        dibujarPersonajes(todosPersonajes);
        formulario.reset();
    });
}

//BUSCADOR POR NOMBRE
if (buscador) {
    buscador.addEventListener('input', (evento) => {
        const texto = evento.target.value.toLowerCase();
        const filtrados = todosPersonajes.filter(personaje => personaje.name.toLowerCase().includes(texto));
        dibujarPersonajes(filtrados);
    });
}

//2 ENDPOINTS EXTRA
async function cargarEstadisticasExtra() {
    const infoExtra = document.querySelector('#informacion-api-extra');
    if (!infoExtra) return;

    try {
        const [resLoc, resEpi] = await Promise.all([
            fetch("https://rickandmortyapi.com/api/location"),
            fetch("https://rickandmortyapi.com/api/episode")
        ]);
        const loc = await resLoc.json();
        const epi = await resEpi.json();
        infoExtra.innerHTML = `Hay <strong>${loc.info.count}</strong> mundos y <strong>${epi.info.count}</strong> episodios registrados.`;
    } catch (e) {
        infoExtra.textContent = "Error de conexión galáctica.";
    }
}

document.addEventListener('DOMContentLoaded', inicializarApp);