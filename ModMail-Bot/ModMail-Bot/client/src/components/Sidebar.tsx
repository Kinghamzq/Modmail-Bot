import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  History, 
  Settings, 
  MessageSquare,
  ShieldAlert 
} from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Aktive Tickets", icon: LayoutDashboard },
    { href: "/history", label: "Verlauf", icon: History },
    // { href: "/settings", label: "Settings", icon: Settings }, // Hidden for MVP
  ];

  return (
    <div className="w-64 h-screen bg-[#2b2d31] flex flex-col border-r border-[#1e1f22]">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-gray-100 tracking-tight">ModMail</h1>
          <p className="text-xs text-gray-400 font-mono">v1.0.0</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200 cursor-pointer group",
                  isActive
                    ? "bg-[#3f4147] text-gray-100"
                    : "text-gray-400 hover:bg-[#35373c] hover:text-gray-200"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-gray-500 group-hover:text-gray-300")} />
                {item.label}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 bg-[#232428]">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs font-medium text-gray-400">System Betriebsbereit</span>
        </div>
      </div>
    </div>
  );
}
