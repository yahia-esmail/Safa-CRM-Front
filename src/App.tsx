import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import AppLayout from "@/components/AppLayout";

import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Companies from "./pages/Companies";
import CompanyDetail from "./pages/CompanyDetail";
import CompanyForm from "./pages/CompanyForm";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import OrderForm from "./pages/OrderForm";
import InvoicePdf from "./pages/InvoicePdf";
import Solutions from "./pages/Solutions";
import Users from "./pages/Users";
import ExchangeRates from "./pages/ExchangeRates";
import BulkImport from "./pages/BulkImport";
import ImportLogs from "./pages/ImportLogs";
import AiEmail from "./pages/AiEmail";
import AiInsights from "./pages/AiInsights";
import Profile from "./pages/Profile";
import SaDashboard from "./pages/superadmin/SaDashboard";
import Tenants from "./pages/superadmin/Tenants";
import Plans from "./pages/superadmin/Plans";
import AuditLogs from "./pages/superadmin/AuditLogs";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/companies" element={<Companies />} />
            <Route path="/companies/new" element={<CompanyForm />} />
            <Route path="/companies/import" element={<BulkImport />} />
            <Route
              path="/companies/import/logs"
              element={
                <ProtectedRoute roles={["Admin"]}>
                  <ImportLogs />
                </ProtectedRoute>
              }
            />
            <Route path="/companies/:id" element={<CompanyDetail />} />
            <Route path="/companies/:id/edit" element={<CompanyForm />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/new" element={<OrderForm />} />
            <Route path="/orders/:id" element={<OrderDetail />} />
            <Route path="/invoices/:orderId" element={<InvoicePdf />} />
            <Route path="/ai/email" element={<AiEmail />} />
            <Route
              path="/solutions"
              element={
                <ProtectedRoute roles={["Admin"]}>
                  <Solutions />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute roles={["Admin"]}>
                  <Users />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings/rates"
              element={
                <ProtectedRoute roles={["Admin"]}>
                  <ExchangeRates />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ai/insights"
              element={
                <ProtectedRoute roles={["Admin"]}>
                  <AiInsights />
                </ProtectedRoute>
              }
            />
            <Route
              path="/superadmin"
              element={
                <ProtectedRoute roles={["SuperAdmin"]}>
                  <SaDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/superadmin/tenants"
              element={
                <ProtectedRoute roles={["SuperAdmin"]}>
                  <Tenants />
                </ProtectedRoute>
              }
            />
            <Route
              path="/superadmin/plans"
              element={
                <ProtectedRoute roles={["SuperAdmin"]}>
                  <Plans />
                </ProtectedRoute>
              }
            />
            <Route
              path="/superadmin/audit"
              element={
                <ProtectedRoute roles={["SuperAdmin"]}>
                  <AuditLogs />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
