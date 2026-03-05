# Plataforma Academias Digitales

Plataforma SaaS para mentores y academias digitales. Incluye portal del alumno, LMS, CRM, mensajería y gestión de tareas.

## Requisitos

- **Node.js** v18.19 o superior → [descargar](https://nodejs.org/)
- **npm** v9 o superior (viene con Node)
- **Angular CLI** v19

## Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/Thomas-py/digital-academy.git
cd digital-academy

# 2. Instalar dependencias
npm install

# 3. Iniciar servidor de desarrollo
npm start
```

Abrí el navegador en **http://localhost:4200**

## Usuarios de prueba

| Rol | Email | Contraseña |
|-----|-------|------------|
| Mentor | mentor@academias.com | 123456 |
| Alumno | thomas@gmail.com | 123456 |

## Comandos

```bash
npm start          # Servidor de desarrollo
npm run build      # Build de producción
```

## Stack

- Angular 19 (standalone components, signals)
- Tailwind CSS 3
- TypeScript 5.6
