import { Link } from "wouter";
import { MessageSquare, Clock, Hash } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Ticket } from "@shared/schema";

interface TicketCardProps {
  ticket: Ticket;
}

export function TicketCard({ ticket }: TicketCardProps) {
  const statusColor = ticket.status === 'open' 
    ? 'border-l-4 border-l-green-500' 
    : 'border-l-4 border-l-gray-500 opacity-75';

  return (
    <Link href={`/tickets/${ticket.id}`}>
      <div className={`
        group relative bg-[#2b2d31] rounded-r-lg p-5 mb-3 
        hover:bg-[#35373c] hover:shadow-lg hover:-translate-y-0.5
        transition-all duration-200 cursor-pointer
        ${statusColor}
      `}>
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center gap-2">
            <span className="text-gray-200 font-semibold text-lg group-hover:text-white transition-colors">
              {ticket.username}
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#1e1f22] text-gray-400">
              #{ticket.id.toString().padStart(4, '0')}
            </span>
          </div>
          <span className="text-xs text-gray-500 font-mono flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {ticket.createdAt && formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}
          </span>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-400">
          <div className="flex items-center gap-1.5">
            <Hash className="w-4 h-4 text-gray-500" />
            <span className="font-mono text-xs">{ticket.userId}</span>
          </div>
          {ticket.status === 'open' && (
             <div className="flex items-center gap-1.5 text-green-400/80">
               <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
               <span className="text-xs font-medium uppercase tracking-wider">Aktiv</span>
             </div>
          )}
        </div>
      </div>
    </Link>
  );
}
