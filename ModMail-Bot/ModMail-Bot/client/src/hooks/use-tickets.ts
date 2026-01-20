import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useTickets(status?: 'open' | 'closed') {
  return useQuery({
    queryKey: [api.tickets.list.path, status],
    queryFn: async () => {
      const url = status 
        ? `${api.tickets.list.path}?status=${status}`
        : api.tickets.list.path;
        
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tickets");
      return api.tickets.list.responses[200].parse(await res.json());
    },
  });
}

export function useTicket(id: number) {
  return useQuery({
    queryKey: [api.tickets.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.tickets.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch ticket details");
      return api.tickets.get.responses[200].parse(await res.json());
    },
    enabled: !isNaN(id),
  });
}
