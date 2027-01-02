## X (Twitter) Suite de Mejoras

Una suite práctica para **X (Twitter)** con panel de control integrado — Vista Masonry en varias columnas, descarga de medios en calidad original y unión de varias fotos, bloqueo de anuncios con sincronización multicuenta, interfaz limpia, mejoras de perfil y búsqueda en listas.

> Compatible con la **interfaz nueva y clásica de X** · Cambio automático en **6 idiomas**
>
> **Código abierto**: [GitHub](https://github.com/CDOccc/x-enhancer) ｜ **Soporte**: [Issues](https://github.com/CDOccc/x-enhancer/issues)

---

### Funciones principales

#### Vista Masonry

- **Navegación en varias columnas** *(desactivado por defecto)*
  Muestra los flujos en varias columnas para ver más publicaciones a la vez conservando el estilo nativo de X.

- **Columnas y ancho flexibles**
  Admite columnas automáticas según la ventana (con ancho de columna ajustable) o un número fijo de columnas. Incluye modo **Estándar** (mantiene ambas barras) y **Ancho completo** (oculta la barra derecha y contrae la izquierda en iconos desplegables al pasar el cursor).

- **Activación por página**
  Permite elegir de forma independiente Inicio, Perfil, Comunidades, Listas, Guardados, Buscar, Citas y Menciones en notificaciones.

#### Publicaciones

- **Descargar imágenes y videos**
  Guarda fotos en calidad original, GIFs o videos en máxima calidad en un clic, con carpetas personalizadas, plantillas de nombre, preajustes y vista previa en vivo.

- **Taller de unión de varias fotos**
  Pasa el cursor sobre el botón de descarga multifoto para **Descargar todo | Unir fotos** (o ábrelo con clic derecho / pulsación larga). Incluye diseños `1×N`, `N×1`, `2×2` y `1+2`, reordenado, exclusión de fotos, margen ajustable y exportación PNG original.

- **Copiar enlace y bloqueo rápido**
  Copia URLs limpias en un clic y bloquea autores desde la esquina superior derecha con opción de deshacer y ocultado inmediato.

- **Alta calidad y contenido sensible**
  Prioriza imágenes en alta resolución y máxima calidad de video; opcionalmente revela avisos de contenido sensible y respuestas ocultas *(desactivado por defecto)*.

#### Interfaz limpia

- Oculta botones nativos de publicaciones (Grok, Responder, Repostear, Me gusta, Vistas, Guardar, Compartir).

- Oculta elementos de la barra izquierda, módulos de la barra derecha, paneles flotantes de Grok / Chat y el acceso *Mejoras*.

- Oculta banners de verificación en perfiles y tendencias promocionadas.

- Oculta opcionalmente las sugerencias de «A quién seguir» en Inicio, Explorar y Perfil, el flujo recomendado de «Qué está pasando» debajo de las tendencias en Explorar y «Descubrir más» debajo de las respuestas.

#### Perfil y listas de seguimiento

- **Encabezado de perfil compacto**
  Organiza la presentación del perfil en un diseño horizontal compacto con el banner difuminado hacia la derecha para mostrar más publicaciones de inmediato.

- **Expandir subpestañas de medios**
  Muestra Videos, Fotos y En directo como pestañas principales y oculta automáticamente las vacías.

- **Restaurar pestaña Me gusta** *(desactivado por defecto)*
  Recupera **Me gusta** junto a **Reposts** en tu propio perfil, con reproducción automática de videos que se pausan al salir de pantalla.

- **Desbloquear y buscar en listas**
  Elimina límites de paginación e integra **Solo no seguidos**, contadores y búsqueda resaltada por **nombre, @usuario y biografía** en la cabecera.

#### Bloqueo de anuncios y más

- **Bloqueo automático y sincronización multicuenta** *(desactivado por defecto)*
  Bloquea en cola cuentas promocionadas no seguidas con aviso discreto y botón Deshacer; comparte listas entre cuentas omitiendo siempre a quienes sigues.

- **Reintento automático e idiomas**
  Encola acciones limitadas por cuenta y reintenta tras la pausa; incluye selector de 6 idiomas, importar/exportar configuración y restablecimiento.

---

### Cómo empezar

1. Instala el script y abre `https://x.com/` o `https://twitter.com/`.

2. Haz clic en **Mejoras** en la barra lateral izquierda (o en el menú del gestor de scripts) para activar las funciones que prefieras.

---

### Preguntas frecuentes: ¿Aparece en gris o no funciona en Chrome / Edge?

Chrome y Edge bloquean por defecto los scripts de usuario. Si en Tampermonkey el interruptor está en verde pero el nombre aparece en gris:

1. Abre `edge://extensions/` (Edge) o `chrome://extensions/` (Chrome).

2. Activa el **Modo de desarrollador**.

3. Entra en **Tampermonkey → Detalles**, activa **Permitir scripts de usuario** y pon **Acceso a sitios** en **En todos los sitios**.

4. Reinicia por completo el navegador (o desactiva y vuelve a activar Tampermonkey) y recarga X con `Ctrl + F5`.

---

### Capturas de pantalla

#### Vista Masonry (Ancho completo en varias columnas)

![Vista Masonry (Ancho completo en varias columnas)](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/07-masonry-feed.png)

#### Mejoras de publicaciones y cápsula flotante

![Mejoras de publicaciones y cápsula flotante](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/01-tweet-enhancements.png)

#### Nombres personalizados y carpetas

![Nombres personalizados y carpetas](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/02-panel-tweets.png)

#### Taller de unión de varias fotos

![Taller de unión de varias fotos](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/06-stitch-workbench.png)

#### Pestañas de medios y Me gusta restaurado

![Mejoras de perfil](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/03-profile-media-likes.png)

#### Filtro y búsqueda en listas de seguimiento

![Filtro y búsqueda en listas](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/04-follow-filter-search.png)

#### Bloqueo de anuncios y sincronización multicuenta

![Bloqueo de anuncios y sincronización](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/05-panel-ads-sync.png)
