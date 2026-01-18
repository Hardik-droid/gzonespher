// src/admin/routes.jsx
import React from "react";
import { Route } from "react-router-dom";

import AuthGuard from "@/admin/core/auth/auth.guard.jsx"; // renamed consistently
import AdminLayout from "@/admin/layout/AdminLayout.jsx";
import Login from "@/admin/pages/Login.jsx";
import List from "@/admin/modules/gameposts/pages/List.jsx";
import Editor from "@/admin/modules/gameposts/pages/Editor.jsx";
import Preview from "@/admin/modules/gameposts/pages/Preview.jsx";
import ToastProvider from "@/admin/ui/Toast.jsx";
import ErrorBoundary from "@/admin/ui/ErrorBoundary.jsx";

export const adminRoutes = (
  <>
    {/* Public route (login) */}
    <Route
      path="/admin/login"
      element={
        <ErrorBoundary>
          <Login />
        </ErrorBoundary>
      }
    />

    {/* Protected admin routes */}
    <Route element={<AuthGuard />}>
      <Route
        path="/admin"
        element={
          <ErrorBoundary>
            <ToastProvider>
              <AdminLayout />
            </ToastProvider>
          </ErrorBoundary>
        }
      >
        {/* Dashboard home */}
        <Route index element={<div>Welcome to Admin</div>} />

        {/* GamePosts */}
        <Route path="gameposts" element={<List />} />
        <Route path="gameposts/new" element={<Editor />} />
        <Route path="gameposts/:id/edit" element={<Editor />} />
        <Route path="gameposts/:id/preview" element={<Preview />} />
      </Route>
    </Route>
  </>
);

