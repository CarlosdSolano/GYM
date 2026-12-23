# Repo90 — compilación Android

## Identidad aplicada
- Nombre visible: **Repo90**.
- `appId` conservado como `com.recomposicion90.app` para mantener la identidad técnica de la aplicación anterior.
- Iconos PWA de 192 y 512 px actualizados con el logo Repo90.
- Recursos de launcher Android y arte de splash preparados por `scripts/brand-android.py`.
- Título, manifest web y pantalla de acceso actualizados a Repo90.

## Requisitos locales
- Node.js 22+
- JDK 21
- Android Studio / Android SDK
- Python 3 y Pillow

## Generar APK debug
Desde la raíz del proyecto:

```bash
npm ci
npm run build
npx cap add android   # solo la primera vez; si ya existe android/, omitir
npx cap sync android
python3 -m pip install pillow
python3 scripts/brand-android.py
cd android
./gradlew assembleDebug
```

APK: `android/app/build/outputs/apk/debug/app-debug.apk`.

## Compilación en GitHub Actions
El workflow `.github/workflows/build-android.yml` compila una APK debug instalable en GitHub Actions. Sube el proyecto a un repositorio GitHub, abre **Actions → Build Repo90 Android APK → Run workflow** y descarga el artefacto **Repo90-Android-APK** al finalizar.

## Nota sobre actualizaciones de una instalación anterior
Se conserva `com.recomposicion90.app`. Para instalar encima de otra APK con ese mismo identificador, Android exige que ambas estén firmadas con la misma clave. Esta compilación debug usa la clave debug de GitHub Actions y no sustituye una versión anterior firmada con otra clave. Para publicar/actualizar una versión de producción, configura tu keystore de firma y sus secretos en GitHub Actions.

## Estado de compilación
Este paquete contiene el código fuente y el flujo reproducible de compilación. La APK no se incluye porque el entorno donde se preparó no dispone de Android SDK/Gradle y el registro npm no respondió para completar la instalación de dependencias.
