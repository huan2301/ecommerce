import { BrowserRouter, Route, Routes } from "react-router";
import { Toaster } from "sonner";
import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "./stores/useAuthStore";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import Layout from "./components/layout/Layout";
import { publicRoutes, authRoutes, privateRoutes, adminRoutes } from "./routes";
import NotFound from "./pages/NotFound";
import AdminLayout from "./components/dashboard/AdminLayout";
import ScrollToTop from "./components/layout/ScrollToTop";


function AppInitializer({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const bootstrap = async () => {
      try {
        const state = useAuthStore.getState();

        // Bước 1: Chưa có token → thử refresh từ cookie
        if (!state.accessToken) {
          await state.refresh(); // nếu lỗi → throw → catch bên dưới
        }

        // Bước 2: Có token nhưng chưa có user → fetchMe
        const stateAfterRefresh = useAuthStore.getState();
        if (stateAfterRefresh.accessToken && !stateAfterRefresh.user) {
          await stateAfterRefresh.fetchMe();
        }
      } catch {
        // Bình thường — chưa đăng nhập hoặc cookie hết hạn
      } finally {
        setReady(true); // luôn set ready để app render
      }
    };

    bootstrap();
  }, []);

  if (!ready) {
    return (
      <div className="flex h-screen items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-400">Đang tải...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

function App() {
  return (
    <>
      <Toaster richColors position="top-right" />
      <BrowserRouter>
        <ScrollToTop />
        <AppInitializer>
          <Routes>
            {authRoutes.map(({ path, component: Page }) => (
              <Route key={path} path={path} element={<Page />} />
            ))}

            <Route element={<Layout />}>
              {publicRoutes.map(({ path, component: Page }) => (
                <Route key={path} path={path} element={<Page />} />
              ))}
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                {privateRoutes.map(({ path, component: Page }) => (
                  <Route key={path} path={path} element={<Page />} />
                ))}
              </Route>
            </Route>

            <Route element={<ProtectedRoute adminOnly />}>
              <Route element={<AdminLayout />}>
                {adminRoutes.map(({ path, component: Page }) => (
                  <Route key={path} path={path} element={<Page />} />
                ))}
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AppInitializer>
      </BrowserRouter>
    </>
  );
}

export default App;