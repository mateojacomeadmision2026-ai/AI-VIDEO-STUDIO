# Guía de instalación

## Requisitos

| | Mínimo | Probado en desarrollo |
|---|---|---|
| Sistema | Windows 10 de 64 bits (versión 1803 o posterior) o Windows 11 | — |
| Procesador | x64 de doble núcleo | Perfil objetivo: AMD Ryzen 3 4300U |
| Memoria | 4 GB (se recomiendan 8 GB) | 8 GB |
| Gráficos | Integrados con soporte de WebGL 2 (DirectX 11) | Radeon integrada (perfil objetivo) |
| Disco | ~40 MB | — |
| Componente del sistema | Microsoft Edge WebView2 Runtime | Incluido en Windows 11 y en Windows 10 actualizado |

## Instalar

1. Ejecuta `CORPUS 3D_0.1.0_x64-setup.exe`.
2. Windows SmartScreen puede avisar de que el editor no es conocido, porque el instalador **no está firmado digitalmente**. Pulsa *Más información → Ejecutar de todas formas*.
3. Sigue el asistente. La instalación es **por usuario**: no pide permisos de administrador y se instala en `%LOCALAPPDATA%\CORPUS 3D`.
4. Al terminar tendrás:
   - un acceso directo en el **menú Inicio** («CORPUS 3D»);
   - un acceso directo en el **escritorio**, si marcas la opción;
   - una entrada en *Configuración → Aplicaciones* para desinstalar.

Los archivos `ASSET_LICENSES.md` y `LICENSE.txt` se instalan junto al programa.

### WebView2

CORPUS 3D usa el motor web del sistema (Microsoft Edge WebView2) para dibujar la interfaz. Windows 11 y Windows 10 con las actualizaciones recientes ya lo incluyen. Si falta:

- **Instalador compilado en GitHub Actions** (modo `embedBootstrapper`): lleva el instalador oficial de WebView2. Si el componente falta, lo instala, y para eso necesita internet **sólo durante la instalación**.
- **Instalador compilado en Linux sin acceso a Microsoft** (modo `downloadBootstrapper`): si el componente falta, lo descarga durante la instalación.
- **Equipo sin internet y sin WebView2**: instala antes el *Evergreen Standalone Installer* de WebView2, que se descarga en otro equipo desde la web de Microsoft.

Después de instalar, la aplicación **nunca** se conecta a internet.

## Dónde se guardan los datos

| Qué | Ubicación |
|---|---|
| Base de datos de progreso | `%APPDATA%\app.corpus3d.desktop\corpus3d.sqlite` |
| Copias de seguridad | `%APPDATA%\app.corpus3d.desktop\backups\` |
| Exportaciones (JSON) | `Documentos\CORPUS 3D\Exportaciones\` |
| Capturas del visor | `Documentos\CORPUS 3D\Capturas\` |

La ruta exacta de la base de datos aparece en *Configuración → Datos y contenido*.

## Actualizar

Instala la nueva versión encima de la anterior. La base de datos se conserva y, si cambia su estructura, se migra automáticamente (migraciones numeradas en `src-tauri/migrations`).

## Desinstalar

*Configuración de Windows → Aplicaciones → CORPUS 3D → Desinstalar*, o el acceso «Desinstalar» de la carpeta de instalación. El desinstalador quita el programa y los accesos directos y ofrece la casilla **«Eliminar datos de la aplicación»** para borrar también la base de datos. Las exportaciones y capturas de `Documentos\CORPUS 3D` no se borran, porque son archivos tuyos.

## Solución de problemas

| Problema | Solución |
|---|---|
| La ventana se abre en blanco | Comprueba que WebView2 Runtime está instalado (*Aplicaciones → Microsoft Edge WebView2 Runtime*). |
| El modelo 3D va lento | *Configuración → Calidad gráfica: Baja* y *Limitar a 30 FPS*. Muestra sólo los sistemas que estés estudiando. |
| «No se pudo cargar: …» en el visor | Reinstala la aplicación: los modelos van dentro del ejecutable. |
| Quiero mover mi progreso a otro equipo | *Mi progreso → Exportar* en el equipo original e *Importar* en el nuevo. |
