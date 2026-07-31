import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client.js';
import { formatDate } from '../lib/format.js';
import { label } from '../lib/labels.js';

export default function Lixeira() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['lixeira'],
    queryFn: async () => (await api.get('/lixeira')).data,
  });

  const restaurar = useMutation({
    mutationFn: async ({ tipo, id }) => (await api.post(`/lixeira/${tipo}/${id}/restaurar`)).data,
    onSuccess: () => queryClient.invalidateQueries(),
  });

  return (
    <div>
      <p className="secundario" style={{ marginBottom: 10 }}>Itens excluídos ficam aqui e podem ser restaurados a qualquer momento.</p>
      {isLoading && <div className="spinner">Carregando...</div>}
      <div className="card">
        {data?.length === 0 && <p className="empty-state">Lixeira vazia.</p>}
        {data?.map((item) => (
          <div key={`${item.tipo}-${item.id}`} className="list-item">
            <div>
              <div className="principal">{item.titulo}</div>
              <div className="secundario">{label(item.tipo)} · excluído em {formatDate(item.deletedAt)}</div>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => restaurar.mutate({ tipo: item.tipo, id: item.id })}
              disabled={restaurar.isPending}
            >
              Restaurar
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
