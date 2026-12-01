# Mundo Gaming · Entrega final React (Talento Tech)

E-commerce de hardware gamer (placas madre, tarjetas de video y gabinetes) hecho con **React + Vite**,
con **Firebase** (Authentication + Cloud Firestore) como backend.

- **Sitio publicado:** <https://react-tt-final-pi.vercel.app/>
- **Repositorio:** <https://github.com/SergioDanielGalvan/React-TT-Final>
- **Pre-entrega:** [React-TT-PreEntrega](https://github.com/SergioDanielGalvan/React-TT-PreEntrega) · <https://react-tt-pre-entrega.vercel.app/>
- **Autor:** Sergio Daniel Galván

Es la migración a React del sitio HTML/JS del proyecto final de Front
([TPFinal-Front-TalentoTech-New](https://github.com/SergioDanielGalvan/TPFinal-Front-TalentoTech-New)).

---

## Instalación y ejecución local

Requisitos: **Node.js 20 o superior** y npm.

```bash
git clone https://github.com/SergioDanielGalvan/React-TT-Final.git
cd React-TT-Final
npm install
cp .env.example .env      # en Windows: copy .env.example .env
# completá .env con los datos de Firebase y la key de ImgBB (ver abajo)
npm run dev               # http://localhost:5173
```

Otros comandos:

| Comando | Qué hace |
|---------|----------|
| `npm run build` | Build de producción en `dist/` |
| `npm run preview` | Sirve el build para probarlo |
| `npm run lint` | Revisa el código con ESLint |

### Variables de entorno

Todas empiezan con `VITE_` para que Vite las incluya en el sitio. El archivo `.env` **no se sube a
GitHub** (está en `.gitignore`); en Vercel se cargan en *Settings → Environment Variables* y después
se hace *Redeploy*.

| Variable | De dónde sale |
|----------|---------------|
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | Consola de Firebase → Configuración del proyecto → Tus apps → `firebaseConfig` |
| `VITE_IMGBB_KEY` | <https://api.imgbb.com/> con la cuenta de ImgBB iniciada |

> La configuración web de Firebase no es secreta: lo que protege los datos son las **reglas de
> Firestore**. La key de ImgBB sí conviene no publicarla en el repositorio.

---

## Firebase

### Authentication

Método **Correo electrónico/contraseña**. Las contraseñas las guarda y verifica Firebase (nunca pasan
por el código del sitio). La sesión se mantiene al recargar con `onAuthStateChanged`.

- `/registro` crea la cuenta y su documento `usuarios/{uid}` con `rol: "cliente"`.
- `/login` inicia sesión; los errores de Firebase se muestran en castellano.

### Cloud Firestore

| Colección | Documento | Campos |
|-----------|-----------|--------|
| `productos` | ID legible (ej. `gpu-rtx3090ti`) | `titulo`, `categoria`, `precio`, `stock`, `oferta` (bool), `precioOferta`, `imagen`, `specs` (array), `url`, `destacado`, `creado` |
| `cupones` | ID automático (`addDoc`) | `codigo`, `tipo` (`porcentaje` / `monto` / `categoria`), `valor`, `categoria`, `minimo`, `vence` (`AAAA-MM-DD`), `activo`, `creado` |
| `ordenes` | ID automático | `uid`, `nombre`, `correo`, `items` (array: `id`, `titulo`, `categoria`, `precio`, `cantidad`), `unidades`, `subtotal`, `descuento`, `cupon`, `total`, `fecha`, `estado` |
| `equipo` | ID legible (ej. `sergio`) | `nombre`, `rol`, `avatar`, `github`, `orden` |
| `usuarios` | UID de Authentication | `nombre`, `correo`, `rol` (`cliente` o `admin`), `creado` |

**Reglas de seguridad** (pestaña *Reglas* de Firestore):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function esAdmin() {
      return request.auth != null &&
        get(/databases/$(database)/documents/usuarios/$(request.auth.uid)).data.rol == 'admin';
    }
    match /productos/{id} {
      allow read: if true;
      allow create, delete: if esAdmin();
      // El admin edita todo; un cliente logueado solo puede DESCONTAR stock al comprar.
      allow update: if esAdmin()
                    || (request.auth != null
                        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['stock'])
                        && request.resource.data.stock is int
                        && request.resource.data.stock >= 0
                        && request.resource.data.stock < resource.data.stock);
    }
    match /cupones/{id} {
      allow read: if true;                        // el carrito busca el cupón por su código
      allow create, update, delete: if esAdmin();
    }
    match /ordenes/{id} {
      // cada cliente crea sus órdenes a su nombre; ve las suyas y el admin todas
      allow create: if request.auth != null && request.resource.data.uid == request.auth.uid;
      allow read: if request.auth != null && (resource.data.uid == request.auth.uid || esAdmin());
      allow update, delete: if esAdmin();
    }
    match /equipo/{id} {
      allow read: if true;
      allow write: if esAdmin();
    }
    match /usuarios/{uid} {
      allow read: if request.auth != null && (request.auth.uid == uid || esAdmin());
      allow create: if request.auth != null && request.auth.uid == uid
                    && request.resource.data.rol == 'cliente';
      allow update: if (esAdmin() && request.auth.uid != uid)
                    || (request.auth != null && request.auth.uid == uid
                        && request.resource.data.rol == resource.data.rol);
      allow delete: if request.auth != null && (request.auth.uid == uid || esAdmin());
    }
  }
}
```

- Cualquiera puede **ver** el catálogo; solo un **admin** puede crear, editar o borrar productos.
- Al comprar, un usuario logueado solo puede **bajar el campo `stock`** de un producto (nunca subirlo ni tocar otro campo).
- Cada compra guarda una **orden** a nombre de quien compra: el cliente solo puede leer las suyas y el admin, todas.
- Los cupones se pueden **leer** (el carrito valida el código), pero solo el admin los crea o borra.
- Nadie puede registrarse como admin ni cambiarse el rol a sí mismo.
- Un **admin** puede ver todos los usuarios, cambiarles el rol y borrar sus datos (no los propios).
- Cada usuario puede borrar su propio documento (al eliminar su cuenta desde *Mi perfil*).

### Crear el primer administrador

1. Registrate en el sitio (`/registro`).
2. En la consola de Firebase → Firestore → `usuarios` → tu documento → cambiá `rol` a `admin`.
3. Cerrá sesión y volvé a ingresar: aparece el menú **Gestión**.

### Gestión de usuarios

En **Gestión → Usuarios** (`/admin/usuarios`) el admin ve los usuarios registrados, con buscador, y puede
**pasar a admin / a cliente** o **eliminar** sus datos, siempre con un modal de confirmación. El alta la hace
cada persona desde `/registro`.

Firebase no permite borrar la **cuenta de acceso** de otra persona desde el navegador (requiere el Admin SDK).
Por eso:

- *Eliminar* desde el panel borra los datos del sitio (nombre y rol). Si esa persona vuelve a ingresar, su
  documento se recrea automáticamente como cliente.
- Cada usuario puede borrar su cuenta completa (acceso + datos + carrito) en **Mi perfil → Eliminar mi cuenta**.
- Un admin puede borrar el acceso en la consola de Firebase → Authentication → Usuarios → ⋮ → Borrar cuenta.

### Cupones

Componente **`GestionCupones.jsx`** en la ruta `/admin/cupones` (link **Cupones** en la NavBar del admin), según
el ejercicio práctico de la Clase 10:

- **Crear:** formulario con el código y el porcentaje de descuento (más tipo, compra mínima y vencimiento
  opcionales). Se guarda como documento nuevo en la colección `cupones` con **`addDoc`**.
- **Ver:** tabla con código, beneficio, mínimo, vencimiento y estado, actualizada **en tiempo real** con
  `onSnapshot` (si otro admin crea o borra un cupón, aparece al instante).
- **Eliminar:** botón por cupón, con modal de confirmación, usando **`doc`** + **`deleteDoc`**.

Hay tres tipos:

| Tipo | Ejemplo | Efecto |
|------|---------|--------|
| Porcentaje | `GAMER10` = 10 | 10 % sobre el total del carrito |
| Monto fijo | `MENOS50` = 50 | US$ 50 menos (nunca más que el total) |
| Por categoría | `PLACAS15` = 15, Placas Madre | 15 % solo sobre las placas madre del carrito |

Todos admiten **compra mínima** y **fecha de vencimiento** opcionales. El cliente escribe el código en el carrito:
se valida contra Firestore, se muestra el ahorro en el resumen y se recalcula si cambia el carrito (por ejemplo,
si deja de llegar a la compra mínima).

### Carga inicial de datos

- **Catálogo:** en **Gestión → Importar catálogo inicial** se suben a Firestore, en un solo lote (`writeBatch`),
  los 13 productos de `public/productos.json` (con stock y 4 ofertas). Si un producto ya existe, se sobrescribe.
- **Equipo:** con sesión de admin, la página **Nosotros** muestra el botón *Importar equipo inicial* mientras la
  colección está vacía (sube `public/equipo.json`).

Las credenciales de prueba (admin y cliente) se entregan aparte; no están en el repositorio.

---

## Funcionalidades y requisitos de la entrega final

### Requerimiento #1: CRUD de productos, cupones y equipo con Firestore

| Pide | Dónde está |
|------|------------|
| **Read en Inicio** con filtro `oferta: true` | `pages/Home.jsx` → `<ItemListContainer soloOfertas />`: la consulta a Firestore usa `where('oferta', '==', true)` |
| **Read en Productos** (todos) | `/productos` → `ItemListContainer`, con búsqueda en tiempo real y paginador |
| **Formulario alta / edición** | `pages/admin/ProductoForm.jsx`: imagen por URL web o local (`/imagenes/...`); subir a ImgBB es opcional |
| **Validaciones** | nombre (3+ caracteres), precio > 0, stock entero ≥ 0, precio de oferta > 0 y menor al de lista, URL válida, imagen. En la compra: **cantidad ≤ stock** (contador limitado y verificación en Firestore con una transacción al confirmar) |
| **Lista con Editar y Eliminar** | `pages/admin/AdminProductos.jsx` (precio, oferta y stock por producto) |
| **Delete de productos** | Desde la lista, con modal de confirmación |
| **Carga y errores** | `components/Estado.jsx` (Spinner / Alert con *Reintentar*), mensajes de Firestore traducidos, avisos con React Toastify |
| **Cupones: Create y Delete** (ejercicio Clase 10) | `pages/admin/GestionCupones.jsx` en `/admin/cupones` (link en la NavBar): crea con `addDoc`, borra con `doc` + `deleteDoc` y la lista se actualiza en tiempo real con `onSnapshot`. Se aplican en `pages/Cart.jsx` |
| **Nosotros: Equipo con Read de Firestore** | `pages/Nosotros.jsx` + `services/equipo.js` (colección `equipo`, ordenada por `orden`) |

### Carrito, autenticación e interfaz

| Funcionalidad | Dónde está |
|---------------|------------|
| **Carrito con Context API** (agregar, eliminar, vaciar, cupón) | `context/CartProvider.jsx` + hook `useCart`. Se agrega **desde la card** (botón del carrito) o desde el detalle con cantidad; se elimina o vacía en `/carrito`. Un carrito por usuario en `localStorage` |
| **Autenticación** con Firebase (login y registro) | `context/AuthProvider.jsx`, `pages/Login.jsx`, `pages/Registro.jsx` |
| **Rutas protegidas** | `components/ProtectedRoute.jsx`: `/checkout` y `/perfil` piden sesión; `/admin/*` pide rol admin (si no, 403) |
| **Compras guardadas** | Al confirmar, `registrarCompra()` (`services/productos.js`) valida y descuenta el stock y guarda la orden en `ordenes`, todo en **una transacción**. El cliente ve su historial en **Mi perfil → Mis compras**; el admin, todas en **Gestión → Órdenes** |
| **Gestión de usuarios** (admin) | `pages/admin/AdminUsuarios.jsx`: listado, cambio de rol y baja |
| **Modal de confirmación** | `components/ConfirmModal.jsx` (React-Bootstrap): eliminar producto, cupón o usuario, y vaciar carrito |
| **React-Bootstrap** | `ItemList` con `Row`/`Col`, `Navbar`, `Modal`, `Form`, `Table`, `Pagination`, `Card`, `Spinner`, `Alert` |
| **React Icons**, **styled-components**, **React Helmet** | Íconos en botones; `components/styled/ProductoCard.styles.js` (card con efecto "pasar la hoja"); `components/Seo.jsx` |
| Compatibilidad y limpieza | Diseño responsive, código y archivos sin uso eliminados, ESLint sin errores |

Búsqueda, categoría y página quedan en la URL (`/productos?q=rtx&categoria=Tarjetas+de+Video&pagina=2`),
así se pueden compartir y el botón *Atrás* del navegador funciona.

### Extras

- **Imágenes con ImgBB (opcional):** en el alta/edición, además de pegar una URL, se puede subir la imagen a ImgBB.
- **Dólar oficial** en la NavBar y precio aproximado en pesos en el detalle ([dolarapi.com](https://dolarapi.com)).
- **Contacto con Formspree** (`@formspree/react`) y mapa de Google Maps del local.
- **Modo claro / oscuro** con `data-bs-theme` de Bootstrap.
- Perfil de usuario, checkout simulado, página 404, carrusel y `ScrollToTop`.

---

## Estructura

```
public/
  productos.json            catálogo inicial (para importar a Firestore)
  equipo.json               equipo inicial (para importar a Firestore)
  imagenes/                 logos, slider, equipo
src/
  App.jsx                   rutas
  firebase/config.js        inicialización de Firebase (Auth + Firestore)
  services/productos.js     CRUD de productos en Firestore
  services/usuarios.js      gestión de usuarios (rol y baja)
  services/cupones.js       cupones (crear, listar, buscar por código, eliminar)
  services/equipo.js        equipo de la página Nosotros
  services/ordenes.js       órdenes de compra (mis compras / todas)
  context/                  CartContext/CartProvider, AuthContext/AuthProvider
  hooks/                    useCart, useAuth, useProductos, useDolar
  components/
    layout/                 Layout, Header, NavBar, Footer, TeamCard
    styled/                 estilos con styled-components
    Item, ItemList, ItemDetail, ItemCount, CartWidget, ConfirmModal, Estado, Seo, ProtectedRoute, ...
  pages/                    Home, ItemListContainer, ItemDetailContainer, Cart, Checkout,
                            Login, Registro, Perfil, Nosotros, Contacto, NotFound
  pages/admin/              AdminProductos, ProductoForm, GestionCupones, AdminOrdenes, AdminUsuarios
  data/                     reseñas y marcas (JSON)
  utils/                    formato, precios.js (ofertas y cupones), imgbb.js (subida de imágenes)
  styles/index.css          tema Mundo Gaming sobre Bootstrap 5
```

## Deploy

Publicado en **Vercel** (<https://react-tt-final-pi.vercel.app/>) desde la rama `main`; cada push a `main` genera un deploy nuevo. El dominio `react-tt-final-pi.vercel.app` está agregado en Firebase → Authentication → Dominios autorizados. `vercel.json` (y `public/_redirects` para Netlify)
redirigen todas las rutas a `index.html`, así no dan 404 al recargar.

## Tecnologías

React 19 · Vite · react-router-dom · Firebase (Auth + Firestore) · React-Bootstrap / Bootstrap 5 ·
styled-components · React Icons · react-helmet-async · React Toastify · @formspree/react
