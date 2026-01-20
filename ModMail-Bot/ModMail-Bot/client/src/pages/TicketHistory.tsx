import { useTickets } from "@/hooks/use-tickets";
import { TicketCard } from "@/components/TicketCard";
import { Loader2, Archive, Search } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

export default function TicketHistory() {
  const { data: tickets, isLoading } = useTickets('closed');
  const [search, setSearch] = useState("");

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const filteredTickets = tickets?.filter(t => 
    t.username.toLowerCase().includes(search.toLowerCase()) ||
    t.userId.includes(search)
  ) || [];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Ticket Verlauf</h1>
        <p className="text-gray-400">Archiv aller geschlossenen Support-Gespräche.</p>
      </header>

      <div className="mb-6 relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-500" />
        </div>
        <input
          type="text"
          placeholder="Suche nach Benutzername oder ID..."
          className="w-full bg-[#1e1f22] border border-[#2b2d31] text-gray-200 text-sm rounded-lg focus:ring-primary focus:border-primary block pl-10 p-3 placeholder-gray-500 transition-colors"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredTickets.length > 0 ? (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-1"
        >
          {filteredTickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </motion.div>
      ) : (
        <div className="bg-[#2b2d31] rounded-lg p-12 text-center border border-[#1e1f22] border-dashed">
          <Archive className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-300">Keine archivierten Tickets gefunden</h3>
          <p className="text-gray-500 mt-2">
            {search ? "Versuche deine Suchanfrage anzupassen." : "Geschlossene Tickets erscheinen hier."}
          </p>
        </div>
      )}
    </div>
  );
}
