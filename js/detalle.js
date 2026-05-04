document.addEventListener('DOMContentLoaded', () => {
    const contenedor = document.querySelector('#contenedorDetalle');
    const parametros = new URLSearchParams(window.location.search);
    const idPersonaje = parametros.get('id');

    if (!idPersonaje) {
        contenedor.innerHTML = `<p class="error">Error: No se ha detectado el ID del espécimen.</p>`;
        return;
    }

    const datosLocales = JSON.parse(localStorage.getItem('misPersonajes')) || [];
    const personajeEncontrado = datosLocales.find(personaje => personaje.id == idPersonaje);

    if (personajeEncontrado) {
        generarDetalle(personajeEncontrado, contenedor);
    } else {
        contenedor.innerHTML = `
            <div class="error-contenedor">
                <p class="error">El espécimen con ID ${idPersonaje} no existe en los registros.</p>
                <a href="index.html" class="boton-volver">Volver al inicio</a>
            </div>
        `;
    }
});

function generarDetalle(personaje, contenedor) {
    contenedor.innerHTML = "";
    contenedor.innerHTML = `
        <article class="ficha-completa">
            <div class="detalle-cabecera">
                <img src="${personaje.image}" 
                     alt="${personaje.name}" 
                     class="imagen-grande">
                <h2 class="nombre-personaje">${personaje.name}</h2>
            </div>
            
            <div class="detalle-info">
                <p><strong>Especie:</strong> ${personaje.species || 'Desconocida'}</p>
                <p><strong>Género:</strong> ${personaje.gender || 'Desconocido'}</p>
                <p><strong>Estado actual:</strong> ${personaje.status || 'Desconocido'}</p>
                <p><strong>Origen:</strong> ${personaje.origin?.name || 'Desconocido'}</p>
                <p><strong>Última ubicación:</strong> ${personaje.location?.name || 'Desconocido'}</p>
            </div>
        </article>
    `;
}