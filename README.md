# MakaTracker

Tracker personal para Android, sin ánimo de lucro: hábitos, comida, tareas, biblioteca, dinero, viajes y hobby. Todo se guarda en el propio móvil.

- `makatracker.html`: la aplicación completa, en un solo archivo y sin dependencias. En el proyecto Android es `www/index.html`.
- `preparar-android.mjs` y `package.json`: con ellos se genera el APK usando Capacitor. Hace falta una firma propia en `keystore/makatracker.jks` y su contraseña en la variable `KEYSTORE_PASSWORD`; no se incluyen aquí.

## Horarios de transporte

El buscador de trenes y buses usa la API de [Transitous](https://transitous.org/), solo cuando se pulsa Buscar o se escribe el nombre de un lugar. Los datos son de las [fuentes de Transitous](https://transitous.org/sources/) y de los [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright).

Contacto: abre una incidencia (Issues) en este repositorio.

## Licencia

MIT (`LICENSE.txt`). Los iconos son de [Lucide](https://lucide.dev/) (licencia ISC).
