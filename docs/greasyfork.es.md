## X (Twitter) Enhancer — Medios HD y Unión de Fotos, Nombres Personalizados, Antianuncios y UI Limpia

Una suite práctica todo en uno para X (Twitter) con panel de control extensible (abre **Mejoras** en la barra lateral izquierda o desde el menú de tu gestor de scripts). Incluye descarga de fotos y videos en calidad original con **plantillas de nombre, subcarpetas y taller de unión de varias fotos**, bloqueo de anuncios con sincronización multicuenta, limpieza de interfaz, mejoras de perfil y búsqueda en listas de seguimiento. Totalmente compatible tanto con el **nuevo frontend web de X** como con el **frontend clásico**, con detección automática y cambio en vivo entre **Español, 简体中文, 繁體中文, English, 日本語 y 한국어**.

> **Código abierto**: [GitHub — CDOccc/x-enhancer](https://github.com/CDOccc/x-enhancer) | **Comentarios y errores**: [Issues](https://github.com/CDOccc/x-enhancer/issues)

### Funciones principales

#### Mejoras de publicaciones

- **Copiar enlace**: Botón en la derecha de la barra de acciones para copiar la URL limpia en un clic.
- **Descargar imágenes y videos (nombres personalizados y subcarpetas)**: Guarda fotos en calidad original, GIFs o videos en máxima calidad, con plantillas personalizables de nombre y subcarpetas (preajustes, etiquetas `{handle}` / `{name}` / `{id}` / `{index}` / `{date}` / `{time}` / `{type}` / `{text}` y vista previa en vivo de foto, varias fotos, video y unión).
- **Taller de unión de varias fotos**: Al pasar el cursor sobre el botón de descarga de publicaciones con varias fotos aparece una cápsula rápida (**Descargar todo | Unir fotos**), o abre el taller con clic derecho o pulsación larga — con diseños inteligentes (`1×N` / `N×1` / `2×2` / `1+2`), reordenado por arrastre o clic, invertir/transponer, excluir y restaurar, margen 0px/4px, zoom con minimapa y exportación PNG a resolución original.
- **Bloqueo rápido de autor**: Botón en la esquina superior derecha para bloquear en un clic con opción de deshacer y ocultado inmediato en el timeline.
- **Medios en alta calidad**: Carga imágenes grandes en el feed, originales en vista previa/detalle y prioriza la máxima calidad de video.
- **Mostrar contenido sensible automáticamente** *(desactivado por defecto)*: Revela avisos de contenido sensible y respuestas ocultas si lo activas.

#### Interfaz limpia

- Oculta botones nativos de publicaciones (Explicar con Grok, Responder, Repostear, Me gusta, Vistas, Guardar, Compartir).
- Oculta elementos de la barra lateral izquierda, módulos de la barra derecha y los paneles flotantes de Grok y Chat.
- Oculta banners promocionales de verificación en perfiles y tendencias promocionadas en *Qué está pasando*; también permite ocultar el acceso *Mejoras* de la barra lateral.

#### Perfil

- **Expandir subpestañas de medios**: Muestra Videos, Fotos y En directo como pestañas principales del perfil y oculta automáticamente las vacías.
- **Restaurar pestaña Me gusta** *(desactivado por defecto)*: Recupera **Me gusta** junto a **Reposts** en tu propio perfil con reproducción automática de videos y liberación de memoria al salir de pantalla.

#### Listas de seguidos y seguidores

- **Desbloquear listas completas**: Elimina el corte artificial de paginación en listas de seguimiento.
- **Filtro y búsqueda en la cabecera**: Integrado directamente en la barra de título de las listas con cápsula **Solo no seguidos** (también en tu pestaña Seguidores), insignia unificada de conteo/coincidencias, búsqueda instantánea resaltada en **nombres, @usuarios y biografías**, y carga automática completa.

#### Bloqueo de anuncios y sincronización multicuenta *(desactivado por defecto, opcional)*

- Bloquea en cola cuentas promocionadas que no sigues (nunca afecta a cuentas seguidas), con aviso discreto en el pie derecho y botón Deshacer.
- Comparte la lista de bloqueo entre cuentas del mismo navegador, verifica seguidos antes de sincronizar y admite importar/exportar en JSON.

#### Reintento automático tras límite de frecuencia

- Encola acciones limitadas (seguir/dejar de seguir, bloquear/desbloquear) aisladas por cuenta y las reintenta despacio tras el enfriamiento; reanuda la carga de listas tras errores 429.

#### General

- Selector de idioma en vivo, importar/exportar configuración JSON y restablecimiento con un clic.

### Cómo empezar
1. Instala el script y visita `https://x.com/` o `https://twitter.com/`.
2. Haz clic en **Mejoras** en la barra lateral izquierda (o en el menú del gestor de scripts) para activar las funciones que prefieras.

### Preguntas frecuentes: ¿El script aparece en gris o no funciona en Chrome / Edge?

Las versiones recientes de Chrome y Edge bloquean por defecto la inyección de scripts de usuario. Si en Tampermonkey el interruptor está en verde pero el nombre del script aparece en gris y no se ejecuta:

1. Abre `edge://extensions/` (Edge) o `chrome://extensions/` (Chrome).
2. Activa el **Modo de desarrollador**.
3. Entra en **Tampermonkey → Detalles**, activa **Permitir scripts de usuario** y comprueba que el **Acceso a sitios** esté en **En todos los sitios** (si usas navegación privada, marca también permitir en Incógnito / InPrivate).
4. Reinicia por completo el navegador (o desactiva y vuelve a activar la extensión Tampermonkey) y recarga X con `Ctrl + F5`.

### Capturas de pantalla

**Mejoras de publicaciones y cápsula flotante multifoto**

![Mejoras de publicaciones y cápsula flotante](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/01-tweet-enhancements.png)

**Panel de control — Nombres personalizados y subcarpetas**

![Panel de control — Nombres personalizados](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/02-panel-tweets.png)

**Taller de unión de varias fotos (Diseños · Reordenar · PNG original)**

![Taller de unión de varias fotos](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/06-stitch-workbench.png)

**Pestañas de medios y Me gusta restaurado**

![Mejoras de perfil](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/03-profile-media-likes.png)

**Filtro en cabecera y búsqueda de biografías**

![Filtro y búsqueda en listas](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/04-follow-filter-search.png)

**Bloqueo de anuncios y sincronización multicuenta**

![Bloqueo de anuncios y sincronización](https://raw.githubusercontent.com/CDOccc/x-enhancer/main/screenshots/05-panel-ads-sync.png)
