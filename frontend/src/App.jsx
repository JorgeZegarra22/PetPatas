import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Home from './pages/public/Home';
import Header from './components/shared/Header';
import StoreLayout from './components/shared/StoreLayout';
import PageLoading from './components/shared/PageLoading';
import layoutStyles from './components/shared/styles/StoreLayout.module.css';
import NotFound from './pages/NotFound';
import { ROLES_VENTAS } from './routes/dashboardAccess';
import ProtectedRoute from './routes/ProtectedRoute';
import AdminRoute from './routes/AdminRoute';
import { AuthProvider } from './context/AuthContext';
import { CarritoProvider } from './context/CarritoContext';

const Login = lazy(() => import('./pages/public/Login'));
const Register = lazy(() => import('./pages/public/Register'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const FavoritoList = lazy(() => import('./pages/client/FavoritoList'));
const ProductList = lazy(() => import('./pages/public/ProductList'));
const ProductDetail = lazy(() => import('./pages/public/ProductDetail'));
const AlmacenPage = lazy(() => import('./pages/admin/AlmacenPage'));
const DeliveryPage = lazy(() => import('./pages/admin/DeliveryPage'));
const Verify = lazy(() => import('./pages/public/Verify'));
const ProductosPage = lazy(() => import('./pages/admin/ProductosPage'));
const CategoriasPage = lazy(() => import('./pages/admin/CategoriasPage'));
const MarcasPage = lazy(() => import('./pages/admin/MarcasPage'));
const EspeciesPage = lazy(() => import('./pages/admin/EspeciesPage'));
const EtiquetasPage = lazy(() => import('./pages/admin/EtiquetasPage'));
const TallasPage = lazy(() => import('./pages/admin/TallasPage'));
const PesosPage = lazy(() => import('./pages/admin/PesosPage'));
const ColoresPage = lazy(() => import('./pages/admin/ColoresPage'));
const ServiciosPage = lazy(() => import('./pages/admin/ServiciosPage'));
const Cupones = lazy(() => import('./pages/admin/Cupones'));
const PedidosPage = lazy(() => import('./pages/admin/PedidosPage'));
const UsuariosPage = lazy(() => import('./pages/admin/UsuariosPage'));
const VariantesPage = lazy(() => import('./pages/admin/VariantesPage'));
const ComprasPage = lazy(() => import('./pages/admin/ComprasPage'));
const LotesPage = lazy(() => import('./pages/admin/LotesPage'));
const Historial = lazy(() => import('./pages/client/Historial'));
const Pedido = lazy(() => import('./pages/client/Pedido'));
const MisMascotas = lazy(() => import('./pages/client/MisMascotas'));
const ServicioList = lazy(() => import('./pages/public/ServicioList'));
const ServicioDetail = lazy(() => import('./pages/public/ServicioDetail'));
const Carrito = lazy(() => import('./pages/public/Carrito'));
const RazasPage = lazy(() => import('./pages/admin/RazasPage'));
const EditarPerfil = lazy(() => import('./pages/client/EditarPerfil'));
const Panel = lazy(() => import('./pages/admin/Panel'));
const Notificacion = lazy(() => import('./pages/client/Notificacion'));
const ResultadoPago = lazy(() => import('./pages/client/ResultadoPago'));
const ResumenPedido = lazy(() => import('./pages/client/ResumenPedido'));

function App() {
  return (
    <AuthProvider>
      <CarritoProvider>
        <div className={layoutStyles.shell}>
          <Header />
          <Suspense fallback={<PageLoading />}>
            <Routes>
              {/* Rutas para el admin */}
              <Route element={<AdminRoute roles={ROLES_VENTAS} />}>
                <Route path="/dashboard" element={<Dashboard />}>
                  <Route path="" element={<Panel />} />
                  <Route element={<AdminRoute roles={ROLES_VENTAS} />}>
                    <Route path="pedidos" element={<PedidosPage />} />
                    <Route path="usuarios" element={<UsuariosPage />} />
                    <Route path="almacen" element={<AlmacenPage />} />
                    <Route path="delivery" element={<DeliveryPage />} />
                  </Route>
                  <Route element={<AdminRoute />}>
                    <Route path="cupones" element={<Cupones />} />
                    <Route path="productos" element={<ProductosPage />} />
                    <Route path="variantes" element={<VariantesPage />} />
                    <Route path="categorias" element={<CategoriasPage />} />
                    <Route path="marcas" element={<MarcasPage />} />
                    <Route path="especies" element={<EspeciesPage />} />
                    <Route path="etiquetas" element={<EtiquetasPage />} />
                    <Route path="tallas" element={<TallasPage />} />
                    <Route path="pesos" element={<PesosPage />} />
                    <Route path="colores" element={<ColoresPage />} />
                    <Route path="servicios" element={<ServiciosPage />} />
                    <Route path="compras" element={<ComprasPage />} />
                    <Route path="lotes" element={<LotesPage />} />
                    <Route path="razas" element={<RazasPage />} />
                  </Route>
                </Route>
              </Route>
              <Route element={<StoreLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/registro" element={<Register />} />
                <Route path="/verificar" element={<Verify />} />
                <Route path="/carrito" element={<Carrito />} />
                <Route path="/productos" element={<ProductList />} />
                <Route path="/producto/:productoId" element={<ProductDetail />} />
                <Route element={<ProtectedRoute />}>
                  <Route path="/perfil" element={<EditarPerfil />} />
                </Route>
                <Route element={<ProtectedRoute />}>
                  <Route path="/mascotas" element={<MisMascotas />} />
                </Route>

                <Route path="/servicios" element={<ServicioList />} />
                <Route path="/servicio/:servicioId" element={<ServicioDetail />} />

                {/* Rutas protegidas solo para usuarios autenticados */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/favoritos" element={<FavoritoList />} />
                  <Route path="/historial" element={<Historial />} />
                  <Route path="/pedido" element={<Pedido />} />
                  <Route path="/notificacion" element={<Notificacion />} />
                  <Route path="/pago/exito" element={<ResultadoPago />} />
                  <Route path="/pago/cancelado" element={<ResultadoPago cancelado />} />
                  <Route path="/resumen" element={<ResumenPedido/>}/>
                </Route>

                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </div>
      </CarritoProvider>
    </AuthProvider>
  );
}

export default App;
