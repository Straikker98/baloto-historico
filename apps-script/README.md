# Puesta en marcha del backend

1. En la carpeta de Drive (acceso **Restringido**), crea una hoja de cálculo llamada `baloto-db`.
2. En la hoja: Extensiones > Apps Script. Pega `Code.gs` y guarda.
3. En Configuración del proyecto, activa "Mostrar el archivo appsscript.json" y reemplázalo.
4. Ejecuta `probarFuente` y autoriza. El registro debe mostrar el último sorteo y sus números.
5. Ejecuta `crearHojas`.
6. En la pestaña `sorteos`: Archivo > Importar > `sorteos.csv` > "Reemplazar hoja actual",
   sin convertir texto a números ni fechas.
7. Ejecuta `completarFaltantes` (tarda unos minutos). Revisa la pestaña `log`.
8. Implementar > Nueva implementación > Aplicación web. Ejecutar como: tú. Acceso: cualquier persona.
   Guarda la URL que termina en `/exec` para el frontend.
9. Ejecuta `instalarActivadores`.

Si cambias el código, publica una nueva versión de la implementación.
