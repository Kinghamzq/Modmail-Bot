import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { Message } from "@shared/schema";

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  // Discord renders messages differently based on user vs staff
  // But here we are viewing a transcript, so we want a clear distinction.
  
  return (
    <div className={cn(
      "group flex gap-4 px-4 py-3 rounded hover:bg-[#2e3035] transition-colors mb-0.5",
      message.isStaff ? "bg-[#2b2d31]/30" : ""
    )}>
      {/* Avatar Placeholder */}
      <div className={cn(
        "w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-white shadow-sm mt-0.5",
        message.isStaff ? "bg-primary" : "bg-gray-600"
      )}>
        {message.senderName.substring(0, 1).toUpperCase()}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1">
          <span className={cn(
            "font-semibold hover:underline cursor-pointer",
            message.isStaff ? "text-primary" : "text-white"
          )}>
            {message.senderName}
          </span>
          {message.isStaff && (
            <span className="bg-primary px-1.5 rounded text-[10px] font-bold text-white uppercase tracking-wide">
              BOT
            </span>
          )}
          <span className="text-xs text-gray-400 ml-1">
            {message.createdAt && format(new Date(message.createdAt), "MM/dd/yyyy h:mm a")}
          </span>
        </div>

        <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">
          {message.content}
        </p>
        
        {message.attachments && Array.isArray(message.attachments) && message.attachments.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {(message.attachments as string[]).map((url, i) => (
              <a 
                key={i} 
                href={url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="block max-w-sm rounded overflow-hidden border border-[#1e1f22] bg-black/20 hover:border-primary/50 transition-colors"
              >
                 <img src={url} alt="attachment" className="max-h-60 object-contain" />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
