import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client.js';

export function useList(resource, params = {}) {
  return useQuery({
    queryKey: [resource, 'list', params],
    queryFn: async () => (await api.get(`/${resource}`, { params })).data,
  });
}

export function useTrash(resource) {
  return useQuery({
    queryKey: [resource, 'trash'],
    queryFn: async () => (await api.get(`/${resource}/lixeira`)).data,
  });
}

export function useItem(resource, id) {
  return useQuery({
    queryKey: [resource, 'item', id],
    queryFn: async () => (await api.get(`/${resource}/${id}`)).data,
    enabled: !!id,
  });
}

export function useCreate(resource) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => (await api.post(`/${resource}`, payload)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [resource] }),
  });
}

export function useUpdate(resource) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }) => (await api.put(`/${resource}/${id}`, payload)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [resource] }),
  });
}

export function useRemove(resource) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => (await api.delete(`/${resource}/${id}`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [resource] }),
  });
}

export function useRestore(resource) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => (await api.post(`/${resource}/${id}/restaurar`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [resource] }),
  });
}
