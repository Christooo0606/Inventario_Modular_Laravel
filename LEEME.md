# Inventario modular de TI

Aplicación web con Laravel 13, PHP 8.4 y Blade. Contiene inventarios separados por módulo. Cada inventario tiene sus propias columnas, registros, fotos e historial. Desde **Nuevo inventario** puedes usar un módulo existente o crear uno personalizado. El administrador entra con usuario y contraseña. Desde **Compartir** puedes dar acceso a revisores a un inventario.

## Importar el inventario de Guadalajara

Crea un inventario en cada módulo que quieras utilizar. Abre **Importar Excel** y carga el libro. El importador sugiere la hoja correspondiente al módulo abierto, la fila de encabezados y el identificador. Antes de aplicar, puedes cambiar la selección y revisar las filas nuevas, duplicadas y sin identificador.

| Módulo | Hoja del archivo | Identificador sugerido |
| --- | --- | --- |
| Equipos de cómputo | Equipos de computo | Hostname, columna B |
| Terminales | Terminales | Serie (S/N), columna E |
| Software | Inventario de software | Nombre, columna B |
| Otros equipos | Otros equipos | Identificador / etiqueta, columna F |

Los encabezados del libro están en la fila 3. Cada hoja se importa al inventario de su módulo. Las dos columnas llamadas Responsable en Software se conservan como Responsable y Responsable (2). En **Columnas** puedes renombrar, agregar, ocultar y ordenar campos, además de cambiar su tipo entre texto, número, fecha y lista.

## Registrar y completar la evidencia

- En **Nuevo registro**, llena los campos y elige **Adjuntar foto** o **Tomar foto**. También puedes guardar los datos como pendientes y añadir la foto después. Para software puedes adjuntar una captura de pantalla.
- En la tabla de escritorio y en las fichas de celular puedes abrir o agregar fotos de un registro. Si tu navegador admite captura, **Tomar foto** abre la cámara. También puedes elegir una imagen guardada en el dispositivo.
- En Terminales, fotografía la etiqueta donde se ve el S/N. Un código de barras exacto con una sola coincidencia se vincula automáticamente. Las lecturas de texto quedan sugeridas. Las coincidencias dudosas y las imágenes sin lectura quedan para revisión. Desde **Fotos** puedes vincular, corregir, reintentar o archivar evidencia.
- En los demás módulos, la foto queda vinculada al registro desde el cual la adjuntas. Si cargas fotos sueltas, un ZIP o una carpeta desde la galería, abre cada imagen pendiente para elegir su registro.
- **Completo** indica que el registro tiene al menos una foto vinculada. **Foto pendiente** y **Foto por revisar** permiten localizar el trabajo que falta. Archivar la única foto confirmada devuelve el registro a pendiente.

## Exportar

Desde **Exportar** puedes descargar el Excel, una o varias fotos, o ambos en ZIP o carpeta. **Inventario actualizado** incluye tus columnas y el estado de evidencia. **Excel de origen marcado** conserva el libro importado y marca el identificador de los registros con foto confirmada en la hoja importada. En Terminales esa marca corresponde al S/N cuando lo eliges como identificador. **Fotos faltantes** genera un Excel agrupado por la columna que elijas. Guarda en carpeta desde un navegador que admita el selector de carpetas, como Chrome o Edge en HTTPS.

## Publicar desde el panel de Railway

1. Extrae el ZIP y sube su contenido a un repositorio privado. Deja `Dockerfile`, `composer.json`, la carpeta `app` y la carpeta `public` en la raíz.
2. Crea un servicio conectado al repositorio. Railway detecta el [Dockerfile](https://docs.railway.com/builds/dockerfiles).
3. Agrega `TERMINALES_ADMIN_USUARIO` y `TERMINALES_ADMIN_CONTRASENA` como variables del servicio. El usuario predeterminado es `admin`. Elige una contraseña de entre 15 y 256 caracteres. Si las cambias, vuelve a desplegar para aplicar las credenciales nuevas.
4. Monta un [volumen persistente](https://docs.railway.com/volumes) en `/data` y usa una réplica. Configura `/healthz` como **Healthcheck Path**.
5. En **Public Networking**, pulsa **Generate Domain** y entra con las credenciales desde la [dirección HTTPS](https://docs.railway.com/networking/public-networking). Usa esa dirección para compartir invitaciones con los revisores.

El contenedor incluye las dependencias de PHP y el proceso de lectura con ZXing y Tesseract. Para una prueba con Docker Compose, copia `.env.example` a `.env`, configura las credenciales, inicia el servicio y abre [http://127.0.0.1:8080](http://127.0.0.1:8080).

## Conservar registros y fotos al actualizar

Si ya usabas la versión Laravel anterior, respalda `/data` con el servicio detenido y reutiliza el volumen al desplegar el ZIP nuevo. La migración conserva los inventarios existentes dentro de Terminales con sus columnas, filas, fotos, invitaciones e historial. Si vienes de la versión Python, copia `terminales.sqlite3` y las carpetas `originales`, `miniaturas`, `importaciones` y `cargas` desde el respaldo de `datos`. La cuenta de ejecución del contenedor es `www-data` y necesita acceso de lectura y escritura en el volumen.
