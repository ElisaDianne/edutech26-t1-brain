# Ecos · Tutor académico

Interfaz del estudiante, solo frontend. Ecos guía sin dar respuestas. La identidad del colegio, la inteligencia y el guardado de chats pertenecen al colegio y su webhook único de n8n; no se incorpora otro servicio de autenticación ni base de datos.

## Instalación

```sh
bun install
bun run dev
```

Copia `.env.example` a `.env`. Configura `VITE_N8N_URL` con el webhook público y `VITE_MODO_DEMO=true` para probar sin conexión. Si el webhook está vacío, el demo se activa automáticamente; también con `/?demo=1`. El parámetro `materia` se ignora: hay un único enlace de entrada.

## Demo

El botón de ingreso usa internamente EST-001: Diego Guerrero Delgado, 8vo grado, Colegio Gotitas del Saber, con seis materias. Los chats de ejemplo trabajan la Unidad 2 de Matemática. Los datos del estudiante solo viven en memoria y el código en sessionStorage; se limpian al cerrar sesión. Solo las preferencias del dispositivo (incluido el tema) se guardan en localStorage.

## Contrato con n8n

Todas las acciones siguen usando POST JSON y el mismo webhook. `validar_estudiante` devuelve `estudiante`, `materias: [{ id, nombre }]` y `aviso_aceptado`. `listar_chats` devuelve todos los chats del estudiante; cada chat incluye `materias: [ids]`. `obtener_chat` también incluye estas materias. `enviar_mensaje` envía `materias: [ids]` y `modo` (incluido `general`). Los archivos son solo etiquetas locales: no se suben ni se envían al webhook. El límite es 10 MB por imagen o PDF.

**Ingreso fuera del demo:** se mantiene temporalmente el campo de código y la validación con n8n, por indicación del usuario. No se simula una cuenta escolar ni se usa EST-001 automáticamente en producción. La futura cuenta escolar se implementará con la identidad que gestione el colegio; no se requiere un enlace externo ahora.

La advertencia de inactividad aparece a los 28 minutos y la sesión termina a los 30. «Salir» muestra el resumen; «Cerrar sesión» borra los datos del estudiante.
