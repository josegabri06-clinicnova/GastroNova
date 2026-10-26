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
const ClinicasDentalesPage = React.lazy(() => import("../views/clinicas-dentales/page"));
const ClinicasEsteticasPage = React.lazy(() => import("../views/clinicas-esteticas/page"));
const ClinicasMedicasPage = React.lazy(() => import("../views/clinicas-medicas/page"));

// Dental local pages
const MadridLocalPage = React.lazy(() => import("../views/local/madrid/page"));
const BarcelonaLocalPage = React.lazy(() => import("../views/local/barcelona/page"));
const ValenciaLocalPage = React.lazy(() => import("../views/local/valencia/page"));
const SevillaLocalPage = React.lazy(() => import("../views/local/sevilla/page"));
const MalagaLocalPage = React.lazy(() => import("../views/local/malaga/page"));
const BilbaoLocalPage = React.lazy(() => import("../views/local/bilbao/page"));
const AlicanteLocalPage = React.lazy(() => import("../views/local/alicante/page"));
const ZaragozaLocalPage = React.lazy(() => import("../views/local/zaragoza/page"));
const GranadaLocalPage = React.lazy(() => import("../views/local/granada/page"));
const MurciaLocalPage = React.lazy(() => import("../views/local/murcia/page"));
const ValladolidLocalPage = React.lazy(() => import("../views/local/valladolid/page"));

// Estetica local pages
const MadridEsteticaPage = React.lazy(() => import("../views/local/estetica/madrid/page"));
const BarcelonaEsteticaPage = React.lazy(() => import("../views/local/estetica/barcelona/page"));
const ValenciaEsteticaPage = React.lazy(() => import("../views/local/estetica/valencia/page"));
const SevillaEsteticaPage = React.lazy(() => import("../views/local/estetica/sevilla/page"));
const MalagaEsteticaPage = React.lazy(() => import("../views/local/estetica/malaga/page"));
const BilbaoEsteticaPage = React.lazy(() => import("../views/local/estetica/bilbao/page"));
const AlicanteEsteticaPage = React.lazy(() => import("../views/local/estetica/alicante/page"));
const ZaragozaEsteticaPage = React.lazy(() => import("../views/local/estetica/zaragoza/page"));
const GranadaEsteticaPage = React.lazy(() => import("../views/local/estetica/granada/page"));
const MurciaEsteticaPage = React.lazy(() => import("../views/local/estetica/murcia/page"));
const ValladolidEsteticaPage = React.lazy(() => import("../views/local/estetica/valladolid/page"));

// Medica local pages
const MadridMedicaPage = React.lazy(() => import("../views/local/medica/madrid/page"));
const BarcelonaMedicaPage = React.lazy(() => import("../views/local/medica/barcelona/page"));
const ValenciaMedicaPage = React.lazy(() => import("../views/local/medica/valencia/page"));
const SevillaMedicaPage = React.lazy(() => import("../views/local/medica/sevilla/page"));
const MalagaMedicaPage = React.lazy(() => import("../views/local/medica/malaga/page"));
const BilbaoMedicaPage = React.lazy(() => import("../views/local/medica/bilbao/page"));
const AlicanteMedicaPage = React.lazy(() => import("../views/local/medica/alicante/page"));
const ZaragozaMedicaPage = React.lazy(() => import("../views/local/medica/zaragoza/page"));
const GranadaMedicaPage = React.lazy(() => import("../views/local/medica/granada/page"));
const MurciaMedicaPage = React.lazy(() => import("../views/local/medica/murcia/page"));
const ValladolidMedicaPage = React.lazy(() => import("../views/local/medica/valladolid/page"));

// Blog local pages
const BlogMadridPage = React.lazy(() => import("../views/local/blog/madrid/page"));
const BlogBarcelonaPage = React.lazy(() => import("../views/local/blog/barcelona/page"));
const BlogValenciaPage = React.lazy(() => import("../views/local/blog/valencia/page"));
const BlogSevillaPage = React.lazy(() => import("../views/local/blog/sevilla/page"));
const BlogMalagaPage = React.lazy(() => import("../views/local/blog/malaga/page"));
const BlogBilbaoPage = React.lazy(() => import("../views/local/blog/bilbao/page"));
const BlogAlicantePage = React.lazy(() => import("../views/local/blog/alicante/page"));
const BlogZaragozaPage = React.lazy(() => import("../views/local/blog/zaragoza/page"));
const BlogGranadaPage = React.lazy(() => import("../views/local/blog/granada/page"));
const BlogMurciaPage = React.lazy(() => import("../views/local/blog/murcia/page"));
const BlogValladolidPage = React.lazy(() => import("../views/local/blog/valladolid/page"));

const DashboardLayout = React.lazy(() => import("../layouts/DashboardLayout"));
const ProtectedRoute = React.lazy(() => import("../components/ProtectedRoute"));
const Dashboard = React.lazy(() => import("../views/admin/dashboard/page"));
const Pacientes = React.lazy(() => import("../views/admin/pacientes/page"));
const Citas = React.lazy(() => import("../views/admin/citas/page"));
const Chat = React.lazy(() => import("../views/admin/chat/page"));
const HistorialMedico = React.lazy(() => import("../views/admin/historial-medico/page"));
const Facturas = React.lazy(() => import("../views/admin/facturas/page"));
const InformesFiscales = React.lazy(() => import("../views/admin/informes-fiscales/page"));
const Configuracion = React.lazy(() => import("../views/admin/configuracion/page"));
const Equipo = React.lazy(() => import("../views/admin/equipo/page"));
const AdminLogin = React.lazy(() => import("../views/admin/login/page"));
const ProcesarFactura = React.lazy(() => import("../views/admin/procesar-factura/page"));
const NuevaContrasena = React.lazy(() => import("../views/admin/nueva-contrasena/page"));
const Clinicas = React.lazy(() => import("../views/admin/clinicas/page"));
const NuevaClinica = React.lazy(() => import("../views/admin/clinicas/nueva/page"));
const Perfil = React.lazy(() => import("../views/admin/perfil/page"));
const DoctorKiosk = React.lazy(() => import("../views/doctor/kiosk/page"));
const PerfilesSelector = React.lazy(() => import("../views/admin/perfiles/page"));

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
  { path: "/clinicas-dentales", element: (<Suspense fallback={<LazyFallback />}><ClinicasDentalesPage /></Suspense>) },
  { path: "/clinicas-esteticas", element: (<Suspense fallback={<LazyFallback />}><ClinicasEsteticasPage /></Suspense>) },
  { path: "/clinicas-medicas", element: (<Suspense fallback={<LazyFallback />}><ClinicasMedicasPage /></Suspense>) },

  // Dental routes
  { path: "/software-gestion-clinica-dental-madrid", element: (<Suspense fallback={<LazyFallback />}><MadridLocalPage /></Suspense>) },
  { path: "/software-gestion-clinica-dental-barcelona", element: (<Suspense fallback={<LazyFallback />}><BarcelonaLocalPage /></Suspense>) },
  { path: "/software-gestion-clinica-dental-valencia", element: (<Suspense fallback={<LazyFallback />}><ValenciaLocalPage /></Suspense>) },
  { path: "/software-gestion-clinica-dental-sevilla", element: (<Suspense fallback={<LazyFallback />}><SevillaLocalPage /></Suspense>) },
  { path: "/software-gestion-clinica-dental-malaga", element: (<Suspense fallback={<LazyFallback />}><MalagaLocalPage /></Suspense>) },
  { path: "/software-gestion-clinica-dental-bilbao", element: (<Suspense fallback={<LazyFallback />}><BilbaoLocalPage /></Suspense>) },
  { path: "/software-gestion-clinica-dental-alicante", element: (<Suspense fallback={<LazyFallback />}><AlicanteLocalPage /></Suspense>) },
  { path: "/software-gestion-clinica-dental-zaragoza", element: (<Suspense fallback={<LazyFallback />}><ZaragozaLocalPage /></Suspense>) },
  { path: "/software-gestion-clinica-dental-granada", element: (<Suspense fallback={<LazyFallback />}><GranadaLocalPage /></Suspense>) },
  { path: "/software-gestion-clinica-dental-murcia", element: (<Suspense fallback={<LazyFallback />}><MurciaLocalPage /></Suspense>) },
  { path: "/software-gestion-clinica-dental-valladolid", element: (<Suspense fallback={<LazyFallback />}><ValladolidLocalPage /></Suspense>) },

  // Estetica routes
  { path: "/software-gestion-clinica-estetica-madrid", element: (<Suspense fallback={<LazyFallback />}><MadridEsteticaPage /></Suspense>) },
  { path: "/software-gestion-clinica-estetica-barcelona", element: (<Suspense fallback={<LazyFallback />}><BarcelonaEsteticaPage /></Suspense>) },
  { path: "/software-gestion-clinica-estetica-valencia", element: (<Suspense fallback={<LazyFallback />}><ValenciaEsteticaPage /></Suspense>) },
  { path: "/software-gestion-clinica-estetica-sevilla", element: (<Suspense fallback={<LazyFallback />}><SevillaEsteticaPage /></Suspense>) },
  { path: "/software-gestion-clinica-estetica-malaga", element: (<Suspense fallback={<LazyFallback />}><MalagaEsteticaPage /></Suspense>) },
  { path: "/software-gestion-clinica-estetica-bilbao", element: (<Suspense fallback={<LazyFallback />}><BilbaoEsteticaPage /></Suspense>) },
  { path: "/software-gestion-clinica-estetica-alicante", element: (<Suspense fallback={<LazyFallback />}><AlicanteEsteticaPage /></Suspense>) },
  { path: "/software-gestion-clinica-estetica-zaragoza", element: (<Suspense fallback={<LazyFallback />}><ZaragozaEsteticaPage /></Suspense>) },
  { path: "/software-gestion-clinica-estetica-granada", element: (<Suspense fallback={<LazyFallback />}><GranadaEsteticaPage /></Suspense>) },
  { path: "/software-gestion-clinica-estetica-murcia", element: (<Suspense fallback={<LazyFallback />}><MurciaEsteticaPage /></Suspense>) },
  { path: "/software-gestion-clinica-estetica-valladolid", element: (<Suspense fallback={<LazyFallback />}><ValladolidEsteticaPage /></Suspense>) },

  // Medica routes
  { path: "/software-gestion-clinica-medica-madrid", element: (<Suspense fallback={<LazyFallback />}><MadridMedicaPage /></Suspense>) },
  { path: "/software-gestion-clinica-medica-barcelona", element: (<Suspense fallback={<LazyFallback />}><BarcelonaMedicaPage /></Suspense>) },
  { path: "/software-gestion-clinica-medica-valencia", element: (<Suspense fallback={<LazyFallback />}><ValenciaMedicaPage /></Suspense>) },
  { path: "/software-gestion-clinica-medica-sevilla", element: (<Suspense fallback={<LazyFallback />}><SevillaMedicaPage /></Suspense>) },
  { path: "/software-gestion-clinica-medica-malaga", element: (<Suspense fallback={<LazyFallback />}><MalagaMedicaPage /></Suspense>) },
  { path: "/software-gestion-clinica-medica-bilbao", element: (<Suspense fallback={<LazyFallback />}><BilbaoMedicaPage /></Suspense>) },
  { path: "/software-gestion-clinica-medica-alicante", element: (<Suspense fallback={<LazyFallback />}><AlicanteMedicaPage /></Suspense>) },
  { path: "/software-gestion-clinica-medica-zaragoza", element: (<Suspense fallback={<LazyFallback />}><ZaragozaMedicaPage /></Suspense>) },
  { path: "/software-gestion-clinica-medica-granada", element: (<Suspense fallback={<LazyFallback />}><GranadaMedicaPage /></Suspense>) },
  { path: "/software-gestion-clinica-medica-murcia", element: (<Suspense fallback={<LazyFallback />}><MurciaMedicaPage /></Suspense>) },
  { path: "/software-gestion-clinica-medica-valladolid", element: (<Suspense fallback={<LazyFallback />}><ValladolidMedicaPage /></Suspense>) },

  // Blog local routes
  { path: "/blog-automatizacion-clinicas-madrid", element: (<Suspense fallback={<LazyFallback />}><BlogMadridPage /></Suspense>) },
  { path: "/blog-automatizacion-clinicas-barcelona", element: (<Suspense fallback={<LazyFallback />}><BlogBarcelonaPage /></Suspense>) },
  { path: "/blog-automatizacion-clinicas-valencia", element: (<Suspense fallback={<LazyFallback />}><BlogValenciaPage /></Suspense>) },
  { path: "/blog-automatizacion-clinicas-sevilla", element: (<Suspense fallback={<LazyFallback />}><BlogSevillaPage /></Suspense>) },
  { path: "/blog-automatizacion-clinicas-malaga", element: (<Suspense fallback={<LazyFallback />}><BlogMalagaPage /></Suspense>) },
  { path: "/blog-automatizacion-clinicas-bilbao", element: (<Suspense fallback={<LazyFallback />}><BlogBilbaoPage /></Suspense>) },
  { path: "/blog-automatizacion-clinicas-alicante", element: (<Suspense fallback={<LazyFallback />}><BlogAlicantePage /></Suspense>) },
  { path: "/blog-automatizacion-clinicas-zaragoza", element: (<Suspense fallback={<LazyFallback />}><BlogZaragozaPage /></Suspense>) },
  { path: "/blog-automatizacion-clinicas-granada", element: (<Suspense fallback={<LazyFallback />}><BlogGranadaPage /></Suspense>) },
  { path: "/blog-automatizacion-clinicas-murcia", element: (<Suspense fallback={<LazyFallback />}><BlogMurciaPage /></Suspense>) },
  { path: "/blog-automatizacion-clinicas-valladolid", element: (<Suspense fallback={<LazyFallback />}><BlogValladolidPage /></Suspense>) },

  // Doctor & Terminal Kiosk aliases
  { path: "/doctor", element: <Navigate to="/admin/perfiles" replace /> },
  { path: "/doctor/login", element: <Navigate to="/admin/perfiles" replace /> },

  // Admin routes
  { path: "/admin/login", element: (<Suspense fallback={<LazyFallback />}><AdminLogin /></Suspense>) },
  { path: "/admin/perfiles", element: (<Suspense fallback={<LazyFallback />}><ProtectedRoute><PerfilesSelector /></ProtectedRoute></Suspense>) },
  { path: "/admin/nueva-contrasena", element: (<Suspense fallback={<LazyFallback />}><NuevaContrasena /></Suspense>) },
  { path: "/admin", element: <Navigate to="/admin/dashboard" replace /> },
  { path: "/admin", element: <AdminRoutes />, children: [
    { path: "dashboard", element: (<Suspense fallback={<LazyFallback />}><Dashboard /></Suspense>) },
    { path: "equipo", element: (<Suspense fallback={<LazyFallback />}><Equipo /></Suspense>) },
    { path: "clinicas", element: (<Suspense fallback={<LazyFallback />}><Clinicas /></Suspense>) },
    { path: "clinicas/nueva", element: (<Suspense fallback={<LazyFallback />}><NuevaClinica /></Suspense>) },
    { path: "pacientes", element: (<Suspense fallback={<LazyFallback />}><Pacientes /></Suspense>) },
    { path: "citas", element: (<Suspense fallback={<LazyFallback />}><Citas /></Suspense>) },
    { path: "chat", element: (<Suspense fallback={<LazyFallback />}><Chat /></Suspense>) },
    { path: "historial-medico", element: (<Suspense fallback={<LazyFallback />}><HistorialMedico /></Suspense>) },
    { path: "facturas", element: (<Suspense fallback={<LazyFallback />}><Facturas /></Suspense>) },
    { path: "procesar-factura", element: (<Suspense fallback={<LazyFallback />}><ProcesarFactura /></Suspense>) },
    { path: "informes-fiscales", element: (<Suspense fallback={<LazyFallback />}><InformesFiscales /></Suspense>) },
    { path: "configuracion", element: (<Suspense fallback={<LazyFallback />}><Configuracion /></Suspense>) },
    { path: "perfil", element: (<Suspense fallback={<LazyFallback />}><Perfil /></Suspense>) },
  ]},
  { path: "*", element: <NotFound /> },
];

export default routes;