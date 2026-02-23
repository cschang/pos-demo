import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import ProductPage from "./pages/ProductPage";
import CategoryManagerPage from "./pages/CategoryManagerPage";
import OrderPage from "./pages/OrderPage";
import OrderManagementPage from "./pages/OrderManagementPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import StoreSettingsPage from "./pages/StoreSettingsPage";
import MemberManagement from "./pages/MemberManagement";
import CustomerProfilePage from "./pages/CustomerProfilePage";
import StatisticsPage from "./pages/StatisticsPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";

import { useState, useEffect } from "react";
import useStore from "./store/useStore";
import OrderingQRCodePage from "./pages/OrderingQRCodePage";
import Navbar from "./components/Navbar";
import { Toaster } from 'react-hot-toast';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, userToken } = useStore();
  const location = useLocation();

  if (!isAuthenticated && !userToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (isAuthenticated && !user) {
    return (
      <div className="d-flex justify-content-center mt-5">權限驗證中...</div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    if (user?.role === "CUSTOMER") {
      return <Navigate to="/profile" replace />;
    }
    alert("您沒有訪問此頁面的權限");
    return <Navigate to="/" replace />; 
  }

  return children;
};

function App() {
  const { categories, isReady, initialize } = useStore();
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (!isReady) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Toaster containerStyle={{
        zIndex: 99999,
      }} />
      <Navbar />
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/orders" element={<OrderPage />} />
        <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <CustomerProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/*"
          element={
            <div className="container-fluid">
              <div className="row">
                <main className="col-12 px-md-4 py-4 bg-light min-vh-100">
                  <Routes>
                    <Route
                      path="/order-management"
                      element={
                        <ProtectedRoute>
                          <OrderManagementPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/products"
                      element={
                        <ProtectedRoute>
                          <ProductPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/categories"
                      element={
                        <ProtectedRoute>
                          <CategoryManagerPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/qr-generator"
                      element={
                        <ProtectedRoute>
                          <OrderingQRCodePage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/settings"
                      element={
                        <ProtectedRoute>
                          <StoreSettingsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/members"
                      element={
                        <ProtectedRoute allowedRoles={["OWNER"]}>
                          <MemberManagement />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/statistics"
                      element={
                        <ProtectedRoute>
                          <StatisticsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="*" element={<Navigate to="/" />} />
                  </Routes>
                </main>
              </div>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
