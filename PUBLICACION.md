# Publicar POSTTEE en GitHub Pages

El proyecto está preparado para publicarse desde la raíz del repositorio. El archivo
`index.html` abre automáticamente la página principal y `.nojekyll` hace que GitHub
Pages entregue los archivos estáticos sin procesarlos con Jekyll.

## 1. Probar antes de publicar

No abras solamente los HTML con doble clic. Desde PowerShell, en la carpeta del
proyecto, inicia un servidor local con Node.js:

```powershell
npx serve .
```

Abre la dirección que aparezca en la terminal (normalmente `http://localhost:3000/`).
Para detener el servidor presiona `Ctrl+C`.

## 2. Crear el repositorio local

Ejecuta estos comandos desde la carpeta `PROYECTO POSTTEE`:

```powershell
git add .
git commit -m "Preparar POSTTEE para publicación"
```

El repositorio ya está inicializado y su rama principal se llama `main`.

## 3. Subirlo a GitHub

1. Crea un repositorio nuevo y vacío en GitHub, por ejemplo `posttee`.
2. No agregues README, licencia ni `.gitignore` desde GitHub.
3. Copia la URL HTTPS del repositorio y ejecuta:

```powershell
git remote add origin https://github.com/TU-USUARIO/posttee.git
git push -u origin main
```

## 4. Activar GitHub Pages

En el repositorio abre **Settings > Pages**. En **Build and deployment**, selecciona
**Deploy from a branch**, elige la rama `main`, la carpeta `/(root)` y guarda.

La dirección tendrá esta forma:

```text
https://TU-USUARIO.github.io/posttee/
```

## Limitación actual

Los usuarios, sesiones y reportes se guardan en `localStorage`. Por eso cada navegador
mantiene datos independientes. Publicar el sitio permite compartir la demo, pero para
sincronizar información entre alumnos y administradores será necesario migrar esos datos
a una base de datos y autenticación reales.
