import { useTickets } from "@/hooks/use-tickets";
import { useBotStatus } from "@/hooks/use-bot-status";
import { TicketCard } from "@/components/TicketCard";
import { Loader2, Server, Users, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";

function StatCard({ label, value, icon: Icon, color }: { label: string, value: string | number, icon: any, color: string }) {
  return (
    <div className="bg-[#2b2d31] p-6 rounded-lg border border-[#1e1f22] shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-400 text-sm font-medium">{label}</h3>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const { data: tickets, isLoading: isLoadingTickets } = useTickets('open');
  const { data: status, isLoading: isLoadingStatus } = useBotStatus();

  if (isLoadingTickets || isLoadingStatus) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const activeTicketCount = tickets?.length || 0;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-gray-400">Übersicht über den Status deines ModMail-Systems.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <StatCard 
          label="Bot Status" 
          value={status?.online ? "Online" : "Offline"} 
          icon={Server} 
          color={status?.online ? "text-green-500" : "text-red-500"} 
        />
        <StatCard 
          label="Aktive Tickets" 
          value={activeTicketCount} 
          icon={MessageCircle} 
          color="text-primary" 
        />
        <StatCard 
          label="System Latenz" 
          value={`${Math.round(status?.latency || 0)}ms`} 
          icon={Users} 
          color="text-yellow-500" 
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white">Aktive Tickets</h2>
          <span className="bg-[#2b2d31] text-xs font-mono px-2 py-1 rounded text-gray-400 border border-[#1e1f22]">
            LIVE AKTUALISIERUNG
          </span>
        </div>

        {tickets && tickets.length > 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-1"
          >
            {tickets.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))}
          </motion.div>
        ) : (
          <div className="bg-[#2b2d31] rounded-lg p-12 text-center border border-[#1e1f22] border-dashed">
            <MessageCircle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-300">Keine aktiven Tickets</h3>
            <p className="text-gray-500 mt-2">Gute Arbeit! Alles erledigt.</p>
          </div>
        )}
      </div>
    </div>
  );
}
