# CryptoDash

Un dashboard premium de criptomonedas moderno, rápido y reactivo construido con las últimas características de **Angular 19**. 

## Características principales

- **Stack Moderno**: Angular 19.2.11 con 100% Standalone Components (sin NgModules).
- **Reactividad Nativa**: Uso exclusivo de Signals (`signal`, `computed`, `effect`) para el manejo del estado.
- **Data Fetching Eficiente**: Integración de la API pública de **CoinGecko** utilizando el nuevo `rxResource` y HttpClient.
- **Rendimiento**: Estrategia de detección de cambios `OnPush` en todos los componentes.
- **Nuevo Control Flow**: Uso exclusivo de las sintaxis de template `@if`, `@for` y `@switch`.
- **UI/UX Premium**: Diseño oscuro con *glassmorphism*, variables SCSS, animaciones fluidas y gráficos interactivos usando Chart.js.
- **Funcionalidades integradas**: 
  - **Dashboard**: Vista general con KPIs (Market Cap Total, Volumen 24h, Precio de BTC, Top Gainer) y gráfico interactivo.
  - **Mercados**: Tabla completa de activos con búsqueda reactiva, barra de supply y ordenación por múltiples columnas.
  - **Ajustes**: Panel de preferencias simulado con toggles animados.

## Requisitos previos

- **Node.js**: Versión 18.19.0 o superior (se recomienda la última versión LTS).
- **npm**: Instalador de paquetes (incluido con Node.js).

## Cómo ejecutar la aplicación localmente

1. **Instalar las dependencias del proyecto**:
   Abre una terminal en la raíz del proyecto y ejecuta:
   ```bash
   npm install
   ```

2. **Iniciar el servidor de desarrollo**:
   Ejecuta el siguiente comando para levantar la aplicación:
   ```bash
   npm run start
   ```

3. **Ver la aplicación**:
   El comando anterior abrirá automáticamente tu navegador por defecto. Si no lo hace, navega manualmente a:
   👉 **http://localhost:4200/**

   *Nota: La aplicación cuenta con Hot Module Replacement (HMR), por lo que se recargará automáticamente si realizas cualquier cambio en el código.*

## Construcción para producción

Si deseas generar los archivos minificados y optimizados para producción, ejecuta:

```bash
npm run build
```

El resultado compilado se guardará en el directorio `dist/crypto-dashboard/`.
