# Smart Resource Hub — primera versión

Interfaz responsive para registrar, buscar y explorar recursos para clases de inglés. La página funciona como demostración sin configurar servicios externos; incluye recursos de ejemplo y deja claro que esos registros no son compartidos ni persistentes. Al conectarla a Google Apps Script, lee y escribe recursos en Google Sheets.

## 1. Crear la hoja de Google
1. Crea una hoja de cálculo nueva desde la cuenta institucional que administrará el banco.
2. Nombra la pestaña `Resources`.
3. No es necesario crear encabezados manualmente: Apps Script los genera en la primera ejecución.

## 2. Configurar Apps Script
1. En la hoja, abre **Extensiones → Apps Script**.
2. Reemplaza el contenido de `Code.gs` por el archivo `Code.gs` incluido aquí.
3. Guarda el proyecto.
4. Selecciona **Implementar → Nueva implementación → Aplicación web**.
5. Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier persona** (necesario para este prototipo abierto).
6. Implementa, autoriza los permisos y copia la URL que termina en `/exec`.

> Seguridad: con acceso público, cualquier persona que encuentre la URL de la aplicación puede intentar enviar registros. El script valida campos y evita algunos duplicados, pero todavía no tiene autenticación, límite de peticiones ni moderación. No compartas permisos de edición de la hoja; Apps Script actúa como intermediario.

## 3. Conectar la página
1. Abre `index.html` en un editor de texto.
2. Busca `const API_URL = "";` cerca del inicio del script.
3. Pega la URL `/exec` dentro de las comillas, por ejemplo `const API_URL = "https://script.google.com/macros/s/ID_DE_IMPLEMENTACION/exec";`.
4. Guarda el archivo.

La app usa peticiones POST con `Content-Type: text/plain` para evitar una preflight CORS en el navegador. Prueba la conexión publicada antes de compartirla con el equipo.

## 4. Publicar en Netlify
1. Entra a Netlify y elige **Add new site / Deploy manually** (el nombre puede variar).
2. Arrastra la carpeta del proyecto o, preferiblemente, un ZIP que contenga `index.html` en la raíz.
3. Netlify asignará una URL pública. Puedes cambiar el nombre del sitio desde la configuración.
4. Prueba lectura, registro y filtros desde una ventana privada y desde otro dispositivo.

## Contenido
- `index.html`: interfaz, estilos y comportamiento de búsqueda/registro.
- `Code.gs`: API sencilla para Google Sheets.

## Notas
- Los recursos iniciales son datos de demostración con enlaces de ejemplo. Sustitúyelos o conecta una hoja vacía antes de ponerlo en producción.
- La versión actual guarda enlaces, no sube archivos.
- Las entradas que se añaden sin `API_URL` configurada solo viven en la memoria de esa sesión; no son persistentes.
- Los nombres, descripciones y URLs se muestran como texto escapado; las URLs se validan antes de abrirlas.
