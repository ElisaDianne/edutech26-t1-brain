# Ecos · Tutor académico (Interfaz del estudiante)

Interfaz web **solo frontend** de **Ecos · Tutor académico**, pensada para estudiantes de colegio en Ecuador (primera versión: Matemática de 8vo año de EGB). Ecos guía al estudiante paso a paso sin darle las respuestas y toda la inteligencia y persistencia viven en un webhook de n8n.

## Instalación

Requiere Node.js 20+ o Bun.

```sh
bun install
bun run dev
```

## Configuración de variables

Copia `.env.example` a `.env` y completa las dos variables públicas:

```env
VITE_N8N_URL=https://tu-instancia-n8n.ejemplo.com/webhook/ecos
VITE_MODO_DEMO=
```

- `VITE_N8N_URL`: URL del webhook único de n8n que recibe las acciones (`validar_estudiante`, `aceptar_aviso`, `listar_chats`, `obtener_chat`, `enviar_mensaje`, `pedir_pista`, `terminar_sesion`, `borrar_chat`).
- `VITE_MODO_DEMO`: déjalo vacío en producción o pon `true` para trabajar sin n8n.

## Cómo activar el modo demo

Tienes dos formas de probar la aplicación con datos simulados de Matemática 8vo EGB (sin conectar a n8n):

1. Pon `VITE_MODO_DEMO=true` en `.env`, o
2. Abre el navegador agregando `?demo=1` al enlace de la materia:
   `/?materia=matematica-8vo&demo=1`

Código de estudiante de prueba en modo demo: **`EST-001`**.
