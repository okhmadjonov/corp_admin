import { createBrowserRouter, Navigate } from "react-router-dom";
import { ProtectedRoute } from "@/features/auth/ProtectedRoute";
import AdminLayout from "@/layouts/AdminLayout/AdminLayout";
import LoginPage from "@/pages/LoginPage/LoginPage";
import DashboardPage from "@/pages/DashboardPage/DashboardPage";
import ProductsListPage from "@/pages/ProductsListPage/ProductsListPage";
import ProductFormPage from "@/pages/ProductFormPage/ProductFormPage";
import ReferencesPage from "@/pages/ReferencesPage/ReferencesPage";
import OrdersPage from "@/pages/OrdersPage/OrdersPage";
import PurchasesPage from "@/pages/PurchasesPage/PurchasesPage";
import UsersPage from "@/pages/UsersPage/UsersPage";
import ErrorPage from "@/pages/ErrorPage/ErrorPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage />, errorElement: <ErrorPage /> },
  {
    element: <ProtectedRoute />,
    errorElement: <ErrorPage />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          {
            // sahifadagi kutilmagan xato menyuni "yiqitmaydi" — faqat kontent qismida chiqadi
            errorElement: <ErrorPage inline />,
            children: [
              { path: "/", element: <DashboardPage /> },
              { path: "/products", element: <ProductsListPage /> },
              { path: "/products/new", element: <ProductFormPage /> },
              { path: "/products/:id", element: <ProductFormPage /> },
              { path: "/references", element: <ReferencesPage /> },
              { path: "/orders", element: <OrdersPage /> },
              { path: "/purchases", element: <PurchasesPage /> },
              {
                element: <ProtectedRoute roles={["SuperAdmin"]} />,
                children: [{ path: "/users", element: <UsersPage /> }],
              },
            ],
          },
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);
