import { queryClient } from "./queryClient";

async function fetchAPI(url: string, options?: RequestInit) {
  try {
    const res = await fetch(url, {
      ...options,
      credentials: 'include',
      headers: { "Content-Type": "application/json", ...options?.headers },
    });
    if (!res.ok) {
      let body;
      try {
        body = await res.json();
      } catch (e) {
        body = { message: `${res.status} ${res.statusText}` };
      }
      throw new Error(body.message || `Request failed with status ${res.status}`);
    }
    return res.json();
  } catch (error: any) {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error("Network error - please check your connection");
    }
    throw error;
  }
}

export const api = {
  getBootstrap: () => fetchAPI("/api/bootstrap"),
  completeOnboarding: () => fetchAPI("/api/onboarding/complete", { method: "POST" }),

  // Auth
  register: (data: { email: string; password: string; name: string; role: string }) =>
    fetchAPI("/api/auth/register", { method: "POST", body: JSON.stringify(data) }),
  login: (data: { email: string; password: string }) =>
    fetchAPI("/api/auth/login", { method: "POST", body: JSON.stringify(data) }),
  logout: () => fetchAPI("/api/auth/logout", { method: "POST" }),
  getMe: () => fetchAPI("/api/auth/me"),

  // Users
  getUser: (id: string) => fetchAPI(`/api/users/${id}`),
  updateProfile: (data: any) => fetchAPI("/api/users/me", { method: "PATCH", body: JSON.stringify(data) }),
  searchUsers: (q: string, role?: string) => fetchAPI(`/api/users?q=${encodeURIComponent(q)}${role ? `&role=${role}` : ""}`),

  // Campaigns
  getCampaigns: (filters?: { category?: string; type?: string }) => {
    const params = new URLSearchParams();
    if (filters?.category) params.set("category", filters.category);
    if (filters?.type) params.set("type", filters.type);
    return fetchAPI(`/api/campaigns?${params}`);
  },
  getCampaign: (id: string) => fetchAPI(`/api/campaigns/${id}`),
  createCampaign: (data: any) => fetchAPI("/api/campaigns", { method: "POST", body: JSON.stringify(data) }),
  updateCampaign: (id: string, data: any) => fetchAPI(`/api/campaigns/${id}`, { method: "PATCH", body: JSON.stringify(data) }),

  // Applications
  apply: (data: { campaignId: string; message?: string }) => fetchAPI("/api/applications", { method: "POST", body: JSON.stringify(data) }),
  getMyApplications: () => fetchAPI("/api/applications/me"),
  getCampaignApplications: (campaignId: string) => fetchAPI(`/api/applications/campaign/${campaignId}`),
  updateApplicationStatus: (id: string, status: string) =>
    fetchAPI(`/api/applications/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  getUserCampaigns: (userId: string) => fetchAPI(`/api/campaigns/user/${userId}`),

  // Messages
  getConversations: () => fetchAPI("/api/messages/conversations"),
  getMessages: (userId: string) => fetchAPI(`/api/messages/${userId}`),
  sendMessage: (data: { receiverId: string; text: string }) =>
    fetchAPI("/api/messages", { method: "POST", body: JSON.stringify(data) }),

  // Message Requests
  sendMessageRequest: (data: { receiverId: string; message: string }) =>
    fetchAPI("/api/message-requests", { method: "POST", body: JSON.stringify(data) }),
  getPendingRequests: () => fetchAPI("/api/message-requests/pending"),
  getPendingRequestsCount: () => fetchAPI("/api/message-requests/count"),
  getMessageRequestStatus: (userId: string) => fetchAPI(`/api/message-requests/status/${userId}`),
  respondToRequest: (id: string, status: "accepted" | "declined") =>
    fetchAPI(`/api/message-requests/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),

  // Favorites
  toggleFavorite: (campaignId: string) =>
    fetchAPI("/api/favorites/toggle", { method: "POST", body: JSON.stringify({ campaignId }) }),
  getFavorites: () => fetchAPI("/api/favorites"),
  getCampaignContext: (userId: string) => fetchAPI(`/api/messages/campaign-context/${userId}`),
  getFavoriteCounts: () => fetchAPI("/api/favorites/counts"),
  getFavoritedCampaigns: () => fetchAPI("/api/favorites/campaigns"),
  getApplicationCounts: () => fetchAPI("/api/applications/counts"),

  blockUser: (userId: string) =>
    fetchAPI(`/api/blocks/${userId}`, { method: "POST" }),
  checkBlocked: (userId: string) => fetchAPI(`/api/blocks/check/${userId}`),

  // Reviews
  createReview: (data: { reviewedId: string; campaignId?: string; applicationId?: string; rating: number; comment?: string }) =>
    fetchAPI("/api/reviews", { method: "POST", body: JSON.stringify(data) }),
  getUserReviews: (userId: string) => fetchAPI(`/api/reviews/user/${userId}`),
  canReview: (applicationId: string) => fetchAPI(`/api/reviews/can-review/${applicationId}`),

  // Account
  deleteAccount: () => fetchAPI("/api/users/me", { method: "DELETE" }),

  // Password reset
  forgotPassword: (email: string) =>
    fetchAPI("/api/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) }),
  resetPassword: (token: string, password: string) =>
    fetchAPI("/api/auth/reset-password", { method: "POST", body: JSON.stringify({ token, password }) }),
  verifyEmail: (token: string) =>
    fetchAPI(`/api/auth/verify-email?token=${token}`, { method: "GET" }),

  // Support
  sendSupportReport: (data: {
    reportType: "user" | "help" | "general";
    reportedUserId?: string;
    reportedUserName?: string;
    reason?: string;
    message: string;
  }) => fetchAPI("/api/support/report", { method: "POST", body: JSON.stringify(data) }),
};