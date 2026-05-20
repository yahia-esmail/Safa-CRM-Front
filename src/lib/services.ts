import { api } from "@/lib/api";
import { AuthUser } from "@/stores/auth";

export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ accessToken: string; refreshToken: string; user: AuthUser }>("/auth/login", {
      email,
      password,
    }),
  logout: (refreshToken: string) => api.post("/auth/logout", { refreshToken }),
  forgot: (email: string) => api.post("/auth/forgot-password", { email }),
  reset: (email: string, token: string, newPassword: string) =>
    api.post("/auth/reset-password", { email, token, newPassword }),
};

export const profileApi = {
  get: () => api.get("/profile"),
  update: (body: unknown) => api.put("/profile", body),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.post("/profile/change-password", { currentPassword, newPassword }),
};

export const companiesApi = {
  list: (params: Record<string, unknown> = {}) => api.get("/companies", { params }),
  export: (params: Record<string, unknown> = {}) => api.get("/companies/export", { params, responseType: "blob" }),
  get: (id: string) => api.get(`/companies/${id}`),
  create: (body: unknown) => api.post("/companies", body),
  update: (id: string, body: unknown) => api.put(`/companies/${id}`, body),
  remove: (id: string) => api.delete(`/companies/${id}`),
  assign: (id: string, userId: string) => api.post(`/companies/${id}/assign`, { userId }),
  contacts: {
    list: (id: string) => api.get(`/companies/${id}/contacts`),
    create: (id: string, body: unknown) => api.post(`/companies/${id}/contacts`, body),
    update: (id: string, contactId: string, body: unknown) =>
      api.put(`/companies/${id}/contacts/${contactId}`, body),
    remove: (id: string, contactId: string) =>
      api.delete(`/companies/${id}/contacts/${contactId}`),
  },
  activities: {
    list: (id: string) => api.get(`/companies/${id}/activities`),
    create: (id: string, body: unknown) => api.post(`/companies/${id}/activities`, body),
    update: (companyId: string, activityId: string, body: unknown) => api.put(`/companies/${companyId}/activities/${activityId}`, body),
    remove: (companyId: string, activityId: string) => api.delete(`/companies/${companyId}/activities/${activityId}`),
    toggleComplete: (companyId: string, activityId: string) => api.patch(`/companies/${companyId}/activities/${activityId}/toggle-complete`),
  },
  notes: {
    list: (id: string) => api.get(`/companies/${id}/notes`),
    create: (id: string, body: unknown) => api.post(`/companies/${id}/notes`, body),
    update: (companyId: string, noteId: string, body: unknown) => api.put(`/companies/${companyId}/notes/${noteId}`, body),
    remove: (companyId: string, noteId: string) => api.delete(`/companies/${companyId}/notes/${noteId}`),
  },
  tags: {
    assign: (companyId: string, tagId: string) => api.post(`/companies/${companyId}/tags/${tagId}`),
    remove: (companyId: string, tagId: string) => api.delete(`/companies/${companyId}/tags/${tagId}`),
  },
  bulkAssign: (body: unknown) => api.post("/companies/bulk-assign", body),
  bulkStage: (body: unknown) => api.post("/companies/bulk-stage", body),
  bulkDelete: (body: unknown) => api.post("/companies/bulk-delete", body),
};

export const ordersApi = {
  list: (params: Record<string, unknown> = {}) => api.get("/orders", { params }),
  export: (params: Record<string, unknown> = {}) => api.get("/orders/export", { params, responseType: "blob" }),
  get: (id: string) => api.get(`/orders/${id}`),
  create: (body: unknown) => api.post("/orders", body),
  update: (id: string, body: unknown) => api.put(`/orders/${id}`, body),
};

export const invoicesApi = {
  pdfUrl: (orderId: string) => `/invoices/${orderId}/pdf`,
  sendEmail: (orderId: string) => api.get(`/invoices/${orderId}/send-email`),
};

export const solutionsApi = {
  list: (params: Record<string, unknown> = {}) => api.get("/solutions", { params }),
  create: (body: unknown) => api.post("/solutions", body),
  toggle: (id: string, isActive: boolean) =>
    api.patch(`/solutions/${id}`, { isActive }),
};

export const usersApi = {
  list: () => api.get("/users"),
  create: (body: unknown) => api.post("/users", body),
  update: (id: string, body: unknown) => api.put(`/users/${id}`, body),
  deactivate: (id: string) => api.patch(`/users/${id}`, { isActive: false }),
};

export const dashboardApi = {
  admin: () => api.get("/dashboard/admin"),
  sales: () => api.get("/dashboard/sales"),
};

export const aiApi = {
  composeEmail: (body: unknown) => api.post("/ai/compose-email", body),
  leadScore: (companyId: string) => api.get(`/ai/lead-score/${companyId}`),
  nextAction: (companyId: string) => api.get(`/ai/next-action/${companyId}`),
  insights: () => api.get("/ai/insights"),
};

export const emailApi = {
  send: (body: { to: string; subject: string; body: string; companyId?: string }) =>
    api.post("/email/send", body),
};


export const importApi = {
  template: () => api.get("/companyimport/template", { responseType: "blob" }),
  preview: (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return api.post("/companyimport/preview", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  confirm: (importId: string) => api.post("/companyimport/confirm", { importId }),
  logs: () => api.get("/companyimport/logs"),
};

export const filesApi = {
  upload: (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return api.post<{ url: string; fileName: string }>("/files/upload", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

export const ratesApi = {
  list: (params: Record<string, unknown> = {}) => api.get("/exchangerates", { params }),
  today: () => api.get("/exchangerates/today"),
  refresh: () => api.post("/exchangerates/refresh"),
};

export const superAdminApi = {
  dashboard: () => api.get("/superadmin/dashboard"),
  tenants: {
    list: (params: Record<string, unknown> = {}) => api.get("/superadmin/tenants", { params }),
    get: (id: string) => api.get(`/superadmin/tenants/${id}`),
    create: (body: unknown) => api.post("/superadmin/tenants", body),
    update: (id: string, body: unknown) => api.put(`/superadmin/tenants/${id}`, body),
    toggle: (id: string, isActive: boolean) =>
      api.patch(`/superadmin/tenants/${id}`, { isActive }),
  },
  plans: {
    list: () => api.get("/superadmin/plans"),
    create: (body: unknown) => api.post("/superadmin/plans", body),
    update: (id: string, body: unknown) => api.put(`/superadmin/plans/${id}`, body),
    remove: (id: string) => api.delete(`/superadmin/plans/${id}`),
  },
  audit: (params: Record<string, unknown> = {}) =>
    api.get("/superadmin/audit-logs", { params }),
};

export const tagsApi = {
  list: () => api.get("/tags"),
  create: (body: unknown) => api.post("/tags", body),
  remove: (id: string) => api.delete(`/tags/${id}`),
};

export const activitiesApi = {
  myTasks: (params: Record<string, unknown> = {}) => api.get("/activities/my-tasks", { params }),
};

export const notificationsApi = {
  list: (params: Record<string, unknown> = {}) => api.get("/notifications", { params }),
  unreadCount: () => api.get("/notifications/unread-count"),
  markRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put("/notifications/read-all"),
  remove: (id: string) => api.delete(`/notifications/${id}`),
};

export const smtpApi = {
  get: () => api.get("/smtp"),
  create: (body: unknown) => api.post("/smtp", body),
  update: (body: unknown) => api.put("/smtp", body),
  remove: () => api.delete("/smtp"),
  test: (body: unknown) => api.post("/smtp/test", body),
};

