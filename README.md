# POSTTEE

POSTTEE es un buzón digital participativo para que estudiantes puedan crear reportes,
consultar su seguimiento y mantener comunicación con la mesa directiva.

## Abrir el proyecto

La entrada pública del sitio es `index.html`. Para probarlo localmente, sirve esta
carpeta mediante HTTP y abre la dirección raíz en el navegador.

```powershell
npx serve .
```

## Publicación

El proyecto está preparado para GitHub Pages. Consulta [PUBLICACION.md](PUBLICACION.md)
para ver las instrucciones completas.

## Estado actual

La versión actual guarda usuarios, sesiones y reportes en el almacenamiento local del
navegador. Es adecuada como demo estática; una versión multiusuario necesita una base
de datos, autenticación y almacenamiento de archivos en un servicio backend.
