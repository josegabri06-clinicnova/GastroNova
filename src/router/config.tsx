import React, { Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { Navigate } from "react-router-dom";
import NotFound from "../views/NotFound";
import Home from "../views/home/page";
import SplashLoader from "../components/SplashLoader";

const DemoPage = React.lazy(() => import("../views/demo/page"));
const PruebaWhatsApp = React.lazy(() => import("../views/prueba-whatsapp/page"));
const PrivacyPolicy = React.lazy(() => import("../views/privacy-policy/page"));
const LegalNotice = React.lazy(() => import("../views/legal-notice/page"));
const CookiePolicy = React.lazy(() => import("../views/cookie-policy/page"));
const TerminosDeUso = React.lazy(() => import("../views/terminos-de-uso/page"));
const BlogPage = React.lazy(() => import("../views/blog/page"));
const BlogDetailPage = React.lazy(() => import("../views/blog/detail/page"));

const DashboardLayout = React.lazy(() => import("../layouts/DashboardLayout"));
const ProtectedRoute = React.lazy(() => import("../components/ProtectedRoute"));
const Dashboard = React.lazy(() => import("../views/admin/dashboard/page"));
const PlanoSala = React.lazy(() => import("../views/admin/sala/page"));
const Reservas = React.lazy(() => import("../views/admin/reservas/page"));
const Comensales = React.lazy(() => import("../views/admin/comensales/page"));
const Chat = React.lazy(() => import("../views/admin/chat/page"));
const Albaranes = React.lazy(() => import("../views/admin/albaranes/page"));
const Proveedores = React.lazy(() => import("../views/admin/proveedores/page"));
const Productos = React.lazy(() => import("../views/admin/productos/page"));
const Caja = React.lazy(() => import("../views/admin/caja/page"));
const Ventas = React.lazy(() => import("../views/admin/ventas/page"));
const CuentaPG = React.lazy(() => import("../views/admin/pg/page"));
const Horarios = React.lazy(() => import("../views/admin/horarios/page"));
const InformesFiscales = React.lazy(() => import("../views/admin/informes-fiscales/page"));
const Configuracion = React.lazy(() => import("../views/admin/configuracion/page"));
const Equipo = React.lazy(() => import("../views/admin/equipo/page"));
const AdminLogin = React.lazy(() => import("../views/admin/login/page"));
const NuevaContrasena = React.lazy(() => import("../views/admin/nueva-contrasena/page"));
const Perfil = React.lazy(() => import("../views/admin/perfil/page"));

const LazyFallback = () => <SplashLoader />;

const AdminRoutes = () => (
  <Suspense fallback={<LazyFallback />}>
    <ProtectedRoute>
      <DashboardLayout />
    </ProtectedRoute>
  </Suspense>
);

const routes: RouteObject[] = [
  { path: "/", element: <Home /> },
  { path: "/demo", element: (<Suspense fallback={<LazyFallback />}><DemoPage /></Suspense>) },
  { path: "/prueba-whatsapp", element: (<Suspense fallback={<LazyFallback />}><PruebaWhatsApp /></Suspense>) },
  { path: "/politica-de-privacidad", element: (<Suspense fallback={<LazyFallback />}><PrivacyPolicy /></Suspense>) },
  { path: "/aviso-legal", element: (<Suspense fallback={<LazyFallback />}><LegalNotice /></Suspense>) },
  { path: "/politica-de-cookies", element: (<Suspense fallback={<LazyFallback />}><CookiePolicy /></Suspense>) },
  { path: "/terminos-de-uso", element: (<Suspense fallback={<LazyFallback />}><TerminosDeUso /></Suspense>) },
  { path: "/blog", element: (<Suspense fallback={<LazyFallback />}><BlogPage /></Suspense>) },
  { path: "/blog/:slug", element: (<Suspense fallback={<LazyFallback />}><BlogDetailPage /></Suspense>) },

  // Acceso y recuperación
  { path: "/admin/login", element: (<Suspense fallback={<LazyFallback />}><AdminLogin /></Suspense>) },
  { path: "/admin/nueva-contrasena", element: (<Suspense fallback={<LazyFallback />}><NuevaContrasena /></Suspense>) },
  { path: "/admin", element: <Navigate to="/admin/dashboard" replace /> },

  // Panel SaaS de Restaurante (Protegido)
  {
    path: "/admin",
    element: <AdminRoutes />,
    children: [
      { path: "dashboard", element: (<Suspense fallback={<LazyFallback />}><Dashboard /></Suspense>) },
      { path: "sala", element: (<Suspense fallback={<LazyFallback />}><PlanoSala /></Suspense>) },
      { path: "reservas", element: (<Suspense fallback={<LazyFallback />}><Reservas /></Suspense>) },
      { path: "comensales", element: (<Suspense fallback={<LazyFallback />}><Comensales /></Suspense>) },
      { path: "chat", element: (<Suspense fallback={<LazyFallback />}><Chat /></Suspense>) },
      { path: "albaranes", element: (<Suspense fallback={<LazyFallback />}><Albaranes /></Suspense>) },
      { path: "proveedores", element: (<Suspense fallback={<LazyFallback />}><Proveedores /></Suspense>) },
      { path: "productos", element: (<Suspense fallback={<LazyFallback />}><Productos /></Suspense>) },
      { path: "caja", element: (<Suspense fallback={<LazyFallback />}><Caja /></Suspense>) },
      { path: "ventas", element: (<Suspense fallback={<LazyFallback />}><Ventas /></Suspense>) },
      { path: "pg", element: (<Suspense fallback={<LazyFallback />}><CuentaPG /></Suspense>) },
      { path: "horarios", element: (<Suspense fallback={<LazyFallback />}><Horarios /></Suspense>) },
      { path: "informes-fiscales", element: (<Suspense fallback={<LazyFallback />}><InformesFiscales /></Suspense>) },
      { path: "equipo", element: (<Suspense fallback={<LazyFallback />}><Equipo /></Suspense>) },
      { path: "configuracion", element: (<Suspense fallback={<LazyFallback />}><Configuracion /></Suspense>) },
      { path: "perfil", element: (<Suspense fallback={<LazyFallback />}><Perfil /></Suspense>) },
      { path: "facturas", element: <Navigate to="/admin/albaranes" replace /> },
      { path: "procesar-factura", element: <Navigate to="/admin/albaranes" replace /> },
    ],
  },
  { path: "*", element: <NotFound /> },
];

export default routes;
