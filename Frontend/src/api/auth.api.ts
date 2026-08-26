import { apiClient } from './client';
import { ApiResponse, ClientUser, ClientProfile } from '../types';

export const authApi = {
  login: async (credentials: { email: string; password: string }) => {
    const res = await apiClient.post<ApiResponse<{ user: ClientUser; accessToken: string }>>(
      '/auth/login',
      credentials
    );
    return res.data;
  },

  register: async (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    clientType: 'INDIVIDUAL' | 'BUSINESS';
    businessName?: string;
    panNumber?: string;
    gstin?: string;
  }) => {
    const res = await apiClient.post<ApiResponse<{ user: ClientUser; accessToken: string }>>(
      '/auth/register',
      data
    );
    return res.data;
  },

  logout: async () => {
    const res = await apiClient.post<ApiResponse<void>>('/auth/logout');
    return res.data;
  },

  getMe: async () => {
    const res = await apiClient.get<ApiResponse<ClientUser>>('/auth/me');
    return res.data;
  },

  getProfile: async () => {
    const res = await apiClient.get<ApiResponse<ClientProfile>>('/clients/profile');
    return res.data;
  },

  updateProfile: async (data: Partial<ClientProfile>) => {
    const res = await apiClient.patch<ApiResponse<ClientProfile>>('/clients/profile', data);
    return res.data;
  },

  requestOtp: async (data: {
    identifier: string;
    channel?: 'EMAIL' | 'MOBILE';
    purpose?: string;
  }) => {
    const res = await apiClient.post<
      ApiResponse<{
        challengeId: string;
        channel: 'EMAIL' | 'MOBILE';
        destinationMasked: string;
        expiresIn: number;
        resendCooldown: number;
        message: string;
      }>
    >('/auth/otp/request', { channel: 'EMAIL', purpose: 'LOGIN', ...data });
    return res.data;
  },

  verifyOtp: async (data: { challengeId: string; otp: string }) => {
    const res = await apiClient.post<
      ApiResponse<{
        user?: ClientUser;
        accessToken?: string;
        expiresIn?: number;
        verified: boolean;
      }>
    >('/auth/otp/verify', data);
    return res.data;
  },

  resendOtp: async (data: { challengeId: string }) => {
    const res = await apiClient.post<
      ApiResponse<{
        success: boolean;
        message: string;
        resendCooldown: number;
      }>
    >('/auth/otp/resend', data);
    return res.data;
  },

  forgotPassword: async (email: string) => {
    const res = await apiClient.post<
      ApiResponse<{
        challengeId?: string;
        destinationMasked?: string;
        message: string;
      }>
    >('/auth/forgot-password', { email });
    return res.data;
  },

  resetPassword: async (data: {
    challengeId: string;
    otp: string;
    newPassword: string;
  }) => {
    const res = await apiClient.post<ApiResponse<void>>('/auth/reset-password', data);
    return res.data;
  },
};
