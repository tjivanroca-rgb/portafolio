/* =========================================================
   script.js - detalles de interacción del portafolio
   1) Las tarjetas y secciones aparecen suavemente al bajar.
   2) Filtros de la página Proyectos.
   ========================================================= */

/* ---------- 1) Aparecer al bajar (scroll) ---------- */
(function () {
    var sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!('IntersectionObserver' in window) || sinMovimiento) { return; }

    // Elementos que van a aparecer poco a poco
    var elementos = document.querySelectorAll(
        '.tarjeta, .info, .puesto, .tecnologia, .habilidad, .formulario, .datos, .contenido section > h2'
    );

    // El observador avisa cuando un elemento entra en la pantalla
    var observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
            if (!entrada.isIntersecting) { return; }
            var el = entrada.target;
            // pequeño retraso según la posición, para que no aparezcan todos juntos
            var base = (el.parentNode.className.indexOf('col-') > -1) ? el.parentNode : el;
            var posicion = Array.prototype.indexOf.call(base.parentNode.children, base);
            el.style.animationDelay = ((posicion % 3) * 120) + 'ms';
            el.classList.remove('oculto');
            el.classList.add('aparece');
            observador.unobserve(el);
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

    elementos.forEach(function (el) {
        el.classList.add('oculto');   // empiezan invisibles
        observador.observe(el);
    });
})();

/* ---------- 2) Filtros de proyectos ---------- */
(function () {
    var botones = document.querySelectorAll('[data-filtro]');
    if (botones.length === 0) { return; }   // esta página no tiene filtros

    var columnas = document.querySelectorAll('#listaProyectos > [data-tec]');
    var contador = document.getElementById('contadorProyectos');

    botones.forEach(function (boton) {
        boton.addEventListener('click', function () {
            var filtro = boton.getAttribute('data-filtro');
            var visibles = 0;

            // marcar el botón activo
            botones.forEach(function (b) {
                b.classList.remove('btn-primary');
                b.classList.add('btn-outline-primary');
                b.setAttribute('aria-pressed', 'false');
            });
            boton.classList.remove('btn-outline-primary');
            boton.classList.add('btn-primary');
            boton.setAttribute('aria-pressed', 'true');

            // mostrar solo los proyectos que tienen esa tecnología
            columnas.forEach(function (columna) {
                var tecnologias = columna.getAttribute('data-tec').split(' ');
                var coincide = (filtro === 'todos') || (tecnologias.indexOf(filtro) !== -1);
                columna.classList.toggle('d-none', !coincide);

                if (coincide) {
                    visibles++;
                    var tarjeta = columna.querySelector('.tarjeta');
                    tarjeta.classList.remove('oculto', 'aparece');
                    void tarjeta.offsetWidth;          // reinicia la animación
                    tarjeta.classList.add('aparece');
                }
            });

            contador.textContent = 'Mostrando ' + visibles + (visibles === 1 ? ' proyecto' : ' proyectos');
        });
    });
})();

/* ---------- 3) Tema navideño: botón, nieve y cuenta regresiva ---------- */
(function () {
    var raiz = document.documentElement;
    var boton = document.getElementById('botonTema');
    var sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Nieve: crea 28 copos que caen con una animación de CSS
    function ponerNieve() {
        if (sinMovimiento || document.getElementById('nieve')) { return; }
        var capa = document.createElement('div');
        capa.id = 'nieve';
        capa.setAttribute('aria-hidden', 'true');
        for (var i = 0; i < 28; i++) {
            var copo = document.createElement('i');
            copo.className = 'fa-solid fa-snowflake copo';
            copo.style.left = (Math.random() * 100) + '%';
            copo.style.fontSize = (8 + Math.random() * 10) + 'px';
            copo.style.opacity = 0.35 + Math.random() * 0.45;
            copo.style.animationDuration = (9 + Math.random() * 10) + 's';
            copo.style.animationDelay = '-' + (Math.random() * 18) + 's';   // negativo: ya van cayendo al abrir
            capa.appendChild(copo);
        }
        document.body.appendChild(capa);
    }

    function quitarNieve() {
        var capa = document.getElementById('nieve');
        if (capa) { capa.remove(); }
    }

    // Cuenta regresiva hasta el 25 de diciembre
    function cuentaRegresiva() {
        var texto = document.getElementById('cuentaNavidad');
        if (!texto) { return; }
        var hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        var navidad = new Date(hoy.getFullYear(), 11, 25);
        var dias = Math.round((navidad - hoy) / 86400000);

        if (dias > 1 && dias <= 60) { texto.textContent = 'Faltan ' + dias + ' días para Navidad'; }
        else if (dias === 1)        { texto.textContent = 'Mañana es Navidad'; }
        else if (dias === 0)        { texto.textContent = '¡Hoy es Navidad! Felices fiestas'; }
        else if (dias < 0 && dias >= -10) { texto.textContent = 'Feliz Navidad y próspero Año Nuevo'; }
        else                        { texto.textContent = 'Felices fiestas · Gracias por visitar mi portafolio'; }
    }

    // Deja el botón y la nieve de acuerdo con el tema actual
    function actualizar() {
        var activo = raiz.classList.contains('navidad');
        if (boton) {
            boton.setAttribute('aria-pressed', activo);
            boton.querySelector('span').textContent = activo ? 'Quitar Navidad' : 'Tema navideño';
        }
        if (activo) { ponerNieve(); } else { quitarNieve(); }
    }

    if (boton) {
        boton.addEventListener('click', function () {
            raiz.classList.toggle('navidad');
            try { localStorage.setItem('tema', raiz.classList.contains('navidad') ? 'navidad' : 'formal'); }
            catch (e) { /* si el navegador no permite guardar, no pasa nada */ }
            actualizar();
        });
    }

    cuentaRegresiva();
    actualizar();
})();

/* ---------- 4) Índice "En esta página": marca la sección actual ---------- */
(function () {
    var enlaces = document.querySelectorAll('#indice a[href^="#"]');
    if (enlaces.length === 0 || !('IntersectionObserver' in window)) { return; }

    var observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
            if (!entrada.isIntersecting) { return; }
            enlaces.forEach(function (enlace) {
                var actual = enlace.getAttribute('href') === '#' + entrada.target.id;
                enlace.classList.toggle('activo', actual);
            });
        });
    }, { rootMargin: '-30% 0px -60% 0px' });   // franja de la pantalla donde se "lee"

    enlaces.forEach(function (enlace) {
        var seccion = document.querySelector(enlace.getAttribute('href'));
        if (seccion) { observador.observe(seccion); }
    });
})();

/* ---------- 5) Modo oscuro ---------- */
(function () {
    var raiz = document.documentElement;
    var boton = document.getElementById('botonOscuro');
    if (!boton) { return; }

    function actualizar() {
        var oscuro = raiz.classList.contains('oscuro');
        // Bootstrap tiene sus propios colores oscuros: se activan con data-bs-theme
        raiz.setAttribute('data-bs-theme', oscuro ? 'dark' : 'light');
        boton.setAttribute('aria-pressed', oscuro);
        boton.querySelector('i').className = oscuro ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        boton.querySelector('span').textContent = oscuro ? 'Modo claro' : 'Modo oscuro';
    }

    boton.addEventListener('click', function () {
        raiz.classList.toggle('oscuro');
        try { localStorage.setItem('modo', raiz.classList.contains('oscuro') ? 'oscuro' : 'claro'); }
        catch (e) { /* si no se puede guardar, no pasa nada */ }
        actualizar();
    });

    actualizar();
})();

/* ---------- 6) Modo presentación (para dejar el sitio solo en la feria) ---------- */
/* Baja la página poco a poco y, al llegar al final, pasa a la siguiente
   (Inicio -> Proyectos -> Contacto -> Inicio ...). Se detiene al tocar,
   mover la rueda o presionar una tecla. */
(function () {
    var clave = 'presentacion';
    var paginas = ['index.html', 'proyectos.html', 'contacto.html'];
    var activo = false;
    var temporizador = null;

    var boton = document.createElement('button');
    boton.type = 'button';
    boton.id = 'botonPresentacion';
    boton.className = 'btn btn-dark btn-sm';
    document.body.appendChild(boton);

    function guardar(valor) {
        try {
            if (valor) { sessionStorage.setItem(clave, '1'); } else { sessionStorage.removeItem(clave); }
        } catch (e) { /* sin almacenamiento: solo funciona en esta página */ }
    }

    function dibujarBoton() {
        boton.setAttribute('aria-pressed', activo);
        boton.innerHTML = activo
            ? '<i class="fa-solid fa-stop"></i> Detener presentación'
            : '<i class="fa-solid fa-play"></i> Modo presentación';
    }

    function siguientePagina() {
        var actual = location.pathname.split('/').pop() || 'index.html';
        var posicion = paginas.indexOf(actual);
        return paginas[(posicion + 1) % paginas.length];
    }

    function paso() {
        if (!activo) { return; }
        var modalAbierto = document.body.classList.contains('modal-open');
        var alFinal = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

        if (modalAbierto) {
            temporizador = setTimeout(paso, 300);
        } else if (alFinal) {
            var pagina = siguientePagina();
            // pausa al final para que se alcance a leer
            temporizador = setTimeout(function () { if (activo) { location.href = pagina; } }, 4000);
        } else {
            window.scrollTo({ top: window.scrollY + 1, behavior: 'instant' });
            temporizador = setTimeout(paso, 18);
        }
    }

    function iniciar() {
        activo = true;
        guardar(true);
        dibujarBoton();
        clearTimeout(temporizador);
        temporizador = setTimeout(paso, 1500);   // pequeña espera antes de empezar a bajar
    }

    function detener() {
        activo = false;
        guardar(false);
        clearTimeout(temporizador);
        dibujarBoton();
    }

    boton.addEventListener('click', function () { if (activo) { detener(); } else { iniciar(); } });

    // cualquier interacción de la persona detiene la presentación
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (tipo) {
        document.addEventListener(tipo, function (evento) {
            if (activo && !boton.contains(evento.target)) { detener(); }
        }, { passive: true });
    });

    // si venimos de la página anterior con la presentación encendida, se continúa
    var sigue = false;
    try { sigue = sessionStorage.getItem(clave) === '1'; } catch (e) { /* nada */ }
    if (sigue) { iniciar(); } else { dibujarBoton(); }
})();
