const API_BASE_URL =
  process.env.NODE_ENV === "production"
    ? "https://your-api-domain.com/api"
    : "http://localhost:5001/api";

class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    message: string,
    public isNetworkError = false
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem("authToken");
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

const handleApiResponse = async (response: Response) => {
  const contentType = response.headers.get("content-type");
  const isJson = contentType && contentType.includes("application/json");

  if (!response.ok) {
    const errorData = isJson
      ? await response.json()
      : { message: response.statusText };
    throw new ApiError(
      response.status,
      response.statusText,
      errorData.message || "An error occurred"
    );
  }

  return isJson ? response.json() : response.text();
};

const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config: RequestInit = {
    headers: getAuthHeaders(),
    ...options,
  };

  try {
    const response = await fetch(url, config);
    return await handleApiResponse(response);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    // Check if it's a network error (server not running)
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new ApiError(
        0,
        "Network Error",
        "Backend server is not running. Please start the backend server.",
        true
      );
    }

    throw new ApiError(
      0,
      "Network Error",
      "Failed to connect to the server",
      true
    );
  }
};

// API methods
export const api = {
  // GET request
  get: (endpoint: string) => apiRequest(endpoint, { method: "GET" }),

  // POST request
  post: (endpoint: string, data?: any) =>
    apiRequest(endpoint, {
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    }),

  // PUT request
  put: (endpoint: string, data?: any) =>
    apiRequest(endpoint, {
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    }),

  // PATCH request
  patch: (endpoint: string, data?: any) =>
    apiRequest(endpoint, {
      method: "PATCH",
      body: data ? JSON.stringify(data) : undefined,
    }),

  // DELETE request
  delete: (endpoint: string) => apiRequest(endpoint, { method: "DELETE" }),
};

// User Plans API with offline detection
export const userPlansApi = {
  // Get all plans with optional filters
  getAll: async (params?: {
    page?: number;
    limit?: number;
    userType?: string;
    disabled?: boolean;
    sortBy?: string;
    sortOrder?: string;
  }) => {
    try {
      const searchParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) {
            searchParams.append(key, value.toString());
          }
        });
      }
      const query = searchParams.toString();
      return await api.get(`/user-plans${query ? `?${query}` : ""}`);
    } catch (error) {
      if (error instanceof ApiError && error.isNetworkError) {
        // Return mock data when backend is offline
        return {
          success: false,
          isOffline: true,
          data: { plans: [], pagination: null },
          message:
            "Backend server is offline. Start the backend to see real data.",
        };
      }
      throw error;
    }
  },

  // Get plan by ID
  getById: (id: string) => api.get(`/user-plans/${id}`),

  // Get plans by user type
  getByUserType: (userType: string, includeDisabled = false) =>
    api.get(
      `/user-plans/user-type/${userType}?includeDisabled=${includeDisabled}`
    ),

  // Get default plans
  getDefaults: () => api.get("/user-plans/public/defaults"),

  // Get statistics with offline handling
  getStatistics: async () => {
    try {
      return await api.get("/user-plans/admin/statistics");
    } catch (error) {
      if (error instanceof ApiError && error.isNetworkError) {
        return {
          success: false,
          isOffline: true,
          data: null,
          message: "Backend server is offline",
        };
      }
      throw error;
    }
  },

  // Create new plan
  create: (planData: any) => api.post("/user-plans", planData),

  // Update existing plan
  update: (id: string, planData: any) => api.put(`/user-plans/${id}`, planData),

  // Delete plan
  delete: (id: string) => api.delete(`/user-plans/${id}`),

  // Toggle plan status
  toggleStatus: (id: string) => api.patch(`/user-plans/${id}/toggle-status`),

  // Set as default plan
  setDefault: (id: string) => api.patch(`/user-plans/${id}/set-default`),

  // Duplicate plan
  duplicate: (id: string, planName: string) =>
    api.post(`/user-plans/${id}/duplicate`, { planName }),
};

// Admin Promotions API
export const promotionsApi = {
  // Get all promotions
  getAll: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    userType?: string;
    duration?: string;
    isActive?: boolean;
    expired?: boolean;
    sortBy?: string;
    sortOrder?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    const query = searchParams.toString();
    return api.get(`/promotions${query ? `?${query}` : ""}`);
  },

  // Get promotion by ID
  getById: (id: string) => api.get(`/promotions/${id}`),

  // Get promotion by code
  getByCode: (code: string) => api.get(`/promotions/public/code/${code}`),

  // Get active promotions
  getActive: (userType?: string) => {
    const query = userType ? `?userType=${userType}` : "";
    return api.get(`/promotions/public/active${query}`);
  },

  // Get statistics
  getStatistics: () => api.get("/promotions/admin/statistics"),

  // Create promotion
  create: (promotionData: any) => api.post("/promotions", promotionData),

  // Update promotion
  update: (id: string, promotionData: any) =>
    api.put(`/promotions/${id}`, promotionData),

  // Delete promotion
  delete: (id: string) => api.delete(`/promotions/${id}`),

  // Toggle promotion status
  toggleStatus: (id: string) => api.patch(`/promotions/${id}/toggle-status`),

  // Use promotion
  use: (code: string, userId?: string) =>
    api.post(`/promotions/use/${code}`, { userId }),

  // Duplicate promotion
  duplicate: (id: string, coupon_code: string, name: string) =>
    api.post(`/promotions/${id}/duplicate`, { coupon_code, name }),

  // Bulk update promotions
  bulkUpdate: (promotionIds: string[], updates: any) =>
    api.put("/promotions/bulk/update", { promotionIds, updates }),
};

// Platform users (coaches, athletes, agents)
export const platformUsersApi = {
  getAll: (params?: { page?: number; limit?: number; role?: string; status?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params) Object.entries(params).forEach(([k, v]) => v !== undefined && q.append(k, String(v)));
    const qs = q.toString();
    return api.get(`/users${qs ? `?${qs}` : ""}`);
  },
  create: (data: { name: string; email: string; phone: string; role: string; location?: string; status?: string }) =>
    api.post("/users", data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/users/${id}`, data),
  delete: (id: string) => api.delete(`/users/${id}`),
  setStatus: (id: string, status: string) => api.patch(`/users/${id}/status`, { status }),
};

// user related APIs with offline detection
export const usersApi = {  // change password
  changePassword: (phoneNumber: string, currentPassword: string, newPassword: string) =>
    api.post("/auth/change-password", { phoneNumber, currentPassword, newPassword }),

  // user login api
  login: async (params?: {
    phoneNumber: number | string;
    password: string;
  }) => {
    try {
      return await api.post("/auth/login", params);
    } catch (error) {
      if (error instanceof ApiError && error.isNetworkError) {
        // Return mock data when backend is offline
        return {
          success: false,
          isOffline: true,
          data: { plans: [], pagination: null },
          message:
            "Backend server is offline. Start the backend to see real data.",
        };
      }
      throw error;
    }
  },

  // Get statistics with offline handling
  getUsersStatistics: async (params?: { page: number; limit: number }) => {
    try {
      return await api.get("/auth/user-stats");
    } catch (error) {
      if (error instanceof ApiError && error.isNetworkError) {
        return {
          success: false,
          isOffline: true,
          data: null,
          message: "Backend server is offline",
        };
      }
      throw error;
    }
  },

  // Get roles with offline handling
  getUserRoles: async (params?: { page: number; limit: number }) => {
    try {
      return await api.get("/roles");
    } catch (error) {
      if (error instanceof ApiError && error.isNetworkError) {
        return {
          success: false,
          isOffline: true,
          data: null,
          message: "Backend server is offline",
        };
      }
      throw error;
    }
  },
};

// chat related APIs with offline detection
export const chatRelatedApi = {
  // Get chats with offline handling
  getAllChats: async (params?: { page: number; limit: number }) => {
    try {
      return await api.get("/chat");
    } catch (error) {
      if (error instanceof ApiError && error.isNetworkError) {
        return {
          success: false,
          isOffline: true,
          data: null,
          message: "Backend server is offline",
        };
      }
      throw error;
    }
  },

  // Get chat by ID
  getById: (id: string) => api.get(`/chat/${id}`),
};

// promotional coupon related APIs with offline detection
export const couponRelatedApi = {
  // Get promotional coupons with offline handling
  getAllCoupons: async (params?: { page: number; limit: number }) => {
    try {
      return await api.get("/promotions");
    } catch (error) {
      if (error instanceof ApiError && error.isNetworkError) {
        return {
          success: false,
          isOffline: true,
          data: null,
          message: "Backend server is offline",
        };
      }
      throw error;
    }
  },

  // Get chat by ID
  // getById: (id: string) => api.get(`/chat/${id}`),
};

// user queries related APIs with offline detection
export const queriesRelatedApi = {
  // Get user queries with offline handling
  getAllQueries: async (params?: { page: number; limit: number }) => {
    try {
      return await api.get("/queries");
    } catch (error) {
      if (error instanceof ApiError && error.isNetworkError) {
        return {
          success: false,
          isOffline: true,
          data: null,
          message: "Backend server is offline",
        };
      }
      throw error;
    }
  },

  // send reply
  sendReply: (replyData: any) => api.post(`/queries/${replyData.id}/reply`, replyData),

  // Get chat by ID
  // getById: (id: string) => api.get(`/chat/${id}`),
};

// settings related APIs with offline detection
export const settingsRelatedApi = {
  // Get notification settings with offline handling
  getCoachSettings: async (params?: { page: number; limit: number }) => {
    try {
      return await api.get("/notifications/defaults/coach");
    } catch (error) {
      if (error instanceof ApiError && error.isNetworkError) {
        return {
          success: false,
          isOffline: true,
          data: null,
          message: "Backend server is offline",
        };
      }
      throw error;
    }
  },

  // Get notification settings with offline handling
  getAthleteSettings: async (params?: { page: number; limit: number }) => {
    try {
      return await api.get("/notifications/defaults/athlete");
    } catch (error) {
      if (error instanceof ApiError && error.isNetworkError) {
        return {
          success: false,
          isOffline: true,
          data: null,
          message: "Backend server is offline",
        };
      }
      throw error;
    }
  },

};

export { ApiError };
