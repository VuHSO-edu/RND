import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../services/apiClient';
import {
  TourGuideProfile,
  GroupSession,
  CreateGroupSessionRequest,
  GroupSessionPublicDto,
  TourGuideStats
} from '../types';

interface ApiResponse<T> {
  success: boolean;
  code: string;
  message: string;
  data: T;
}

export const tourGuideQueryKeys = {
  profile: ['tourGuide', 'profile'] as const,
  stats: ['tourGuide', 'stats'] as const,
  activeSessions: ['tourGuide', 'sessions', 'active'] as const,
  allSessions: ['tourGuide', 'sessions', 'all'] as const,
  publicSession: (code: string) => ['publicGroupSession', code] as const,
};

export const tourGuideApi = {
  getProfile: async (): Promise<TourGuideProfile> => {
    const res: any = await apiClient.get('/guide/profile');
    return res.data;
  },
  getStats: async (): Promise<TourGuideStats> => {
    const res: any = await apiClient.get('/guide/stats');
    return res.data;
  },
  createSession: async (payload: CreateGroupSessionRequest): Promise<GroupSession> => {
    const res: any = await apiClient.post('/guide/sessions', payload);
    return res.data;
  },
  getActiveSessions: async (): Promise<GroupSession[]> => {
    const res: any = await apiClient.get('/guide/sessions/active');
    return res.data;
  },
  getAllSessions: async (): Promise<GroupSession[]> => {
    const res: any = await apiClient.get('/guide/sessions');
    return res.data;
  },
  completeSession: async (sessionId: number): Promise<GroupSession> => {
    const res: any = await apiClient.put(`/guide/sessions/${sessionId}/complete`);
    return res.data;
  },
  getPublicSession: async (groupCode: string): Promise<GroupSessionPublicDto> => {
    const res: any = await apiClient.get(`/public/group-sessions/${groupCode}`);
    return res.data;
  }
};

export const useTourGuideProfile = () => {
  return useQuery({
    queryKey: tourGuideQueryKeys.profile,
    queryFn: tourGuideApi.getProfile,
    staleTime: 5 * 60 * 1000
  });
};

export const useTourGuideStats = () => {
  return useQuery({
    queryKey: tourGuideQueryKeys.stats,
    queryFn: tourGuideApi.getStats,
    staleTime: 60 * 1000
  });
};

export const useActiveSessions = () => {
  return useQuery({
    queryKey: tourGuideQueryKeys.activeSessions,
    queryFn: tourGuideApi.getActiveSessions,
    refetchInterval: 30 * 1000 // Tự động làm mới mỗi 30s
  });
};

export const useAllSessions = () => {
  return useQuery({
    queryKey: tourGuideQueryKeys.allSessions,
    queryFn: tourGuideApi.getAllSessions
  });
};

export const useCreateGroupSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateGroupSessionRequest) => tourGuideApi.createSession(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tourGuideQueryKeys.activeSessions });
      queryClient.invalidateQueries({ queryKey: tourGuideQueryKeys.allSessions });
      queryClient.invalidateQueries({ queryKey: tourGuideQueryKeys.stats });
    }
  });
};

export const useCompleteGroupSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: number) => tourGuideApi.completeSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tourGuideQueryKeys.activeSessions });
      queryClient.invalidateQueries({ queryKey: tourGuideQueryKeys.allSessions });
      queryClient.invalidateQueries({ queryKey: tourGuideQueryKeys.stats });
    }
  });
};

export const usePublicGroupSession = (groupCode: string) => {
  return useQuery({
    queryKey: tourGuideQueryKeys.publicSession(groupCode),
    queryFn: () => tourGuideApi.getPublicSession(groupCode),
    enabled: !!groupCode
  });
};
