import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client.js';

export function useEnums() {
  return useQuery({
    queryKey: ['meta', 'enums'],
    queryFn: async () => (await api.get('/meta/enums')).data,
    staleTime: Infinity,
  });
}
