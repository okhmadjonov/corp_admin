import { createBrowserRouter, Navigate } from "react-router-dom";
import { ProtectedRoute } from "@/features/auth/ProtectedRoute";
import AdminLayout from "@/layouts/AdminLayout/AdminLayout";
import LoginPage from "@/pages/LoginPage/LoginPage";
import DashboardPage from "@/pages/DashboardPage/DashboardPage";
import CategoriesPage from "@/pages/CategoriesPage/CategoriesPage";
import ClothesListPage from "@/pages/ClothesListPage/ClothesListPage";
import ClothesFormPage from "@/pages/ClothesFormPage/ClothesFormPage";
import PatternsListPage from "@/pages/PatternsListPage/PatternsListPage";
import PatternFormPage from "@/pages/PatternFormPage/PatternFormPage";
import UsersPage from "@/pages/UsersPage/UsersPage";
import DownloadRequestsPage from "@/pages/DownloadRequestsPage/DownloadRequestsPage";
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
              { path: "/categories", element: <CategoriesPage /> },
              { path: "/clothes", element: <ClothesListPage /> },
              { path: "/clothes/new", element: <ClothesFormPage /> },
              { path: "/clothes/:id", element: <ClothesFormPage /> },
              { path: "/patterns", element: <PatternsListPage /> },
              { path: "/patterns/new", element: <PatternFormPage /> },
              { path: "/patterns/:id", element: <PatternFormPage /> },
              { path: "/downloads", element: <DownloadRequestsPage /> },
              {
                element: <ProtectedRoute roles={["super_admin"]} />,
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
