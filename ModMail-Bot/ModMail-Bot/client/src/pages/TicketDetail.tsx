import { useRoute } from "wouter";
import { useTicket } from "@/hooks/use-tickets";
import { MessageBubble } from "@/components/MessageBubble";
import { Loader2, ArrowLeft, User, Calendar, Hash, Tag } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

export default function TicketDetail() {
  const [, params] = useRoute("/tickets/:id");
  const id = parseInt(params?.id || "0");
  const { data: ticket, isLoading } = useTicket(id);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-400">
        <h2 className="text-xl font-semibold mb-2">Ticket nicht gefunden</h2>
        <Link href="/" className="text-primary hover:underline">Zurück zum Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="bg-[#2b2d31] border-b border-[#1e1f22] px-6 py-4 flex items-center justify-between shrink-0 shadow-md z-10">
        <div className="flex items-center gap-4">
          <Link href="/">
            <button className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-[#35373c] rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <Hash className="w-5 h-5 text-gray-500" />
              <h1 className="text-lg font-bold text-white">ticket-{ticket.username}</h1>
              {ticket.status === 'open' && (
                <span className="bg-green-500/20 text-green-400 text-[10px] px-2 py-0.5 rounded font-mono uppercase border border-green-500/30">
                  Offen
                </span>
              )}
              {ticket.status === 'closed' && (
                <span className="bg-gray-500/20 text-gray-400 text-[10px] px-2 py-0.5 rounded font-mono uppercase border border-gray-500/30">
                  Archiviert
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-0.5 font-mono">ID: {ticket.id}</p>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#313338]">
          <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
            {/* Start of ticket notice */}
            <div className="flex flex-col items-center py-8 text-center px-4">
              <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center text-2xl font-bold text-white mb-4">
                {ticket.username.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-2xl font-bold text-white mb-1">
                {ticket.username}
              </h2>
              <p className="text-gray-400 text-sm mb-4">
                Dies ist der Beginn des Ticket-Verlaufs.
              </p>
              <div className="w-full h-px bg-[#3f4147] max-w-md" />
            </div>

            {/* Messages */}
            <div className="space-y-1 pb-8">
              {ticket.messages && ticket.messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
            </div>
          </div>
          
          {/* Read-only input area visual */}
          <div className="p-4 bg-[#313338] border-t border-[#26272d]">
            <div className="bg-[#383a40] rounded-lg p-3 text-gray-500 text-sm cursor-not-allowed select-none">
              Dies ist eine schreibgeschützte Transkript-Ansicht.
            </div>
          </div>
        </div>

        {/* Info Sidebar */}
        <div className="w-80 bg-[#2b2d31] border-l border-[#1e1f22] p-6 overflow-y-auto shrink-0 hidden lg:block">
          <div className="mb-8">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Benutzer-Details</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-[#1e1f22] p-2 rounded-md">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Benutzername</p>
                  <p className="text-sm font-medium text-gray-200">{ticket.username}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="bg-[#1e1f22] p-2 rounded-md">
                  <Hash className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Benutzer ID</p>
                  <p className="text-sm font-medium text-gray-200 font-mono">{ticket.userId}</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Ticket Info</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-[#1e1f22] p-2 rounded-md">
                  <Calendar className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Erstellt am</p>
                  <p className="text-sm font-medium text-gray-200">
                    {ticket.createdAt && format(new Date(ticket.createdAt), "PP p")}
                  </p>
                </div>
              </div>

              {ticket.closedAt && (
                <div className="flex items-center gap-3">
                  <div className="bg-[#1e1f22] p-2 rounded-md">
                    <Tag className="w-4 h-4 text-red-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Geschlossen am</p>
                    <p className="text-sm font-medium text-gray-200">
                      {format(new Date(ticket.closedAt), "PP p")}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
