import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Sidebar } from "@/components/Sidebar";
import Dashboard from "@/pages/Dashboard";
import TicketHistory from "@/pages/TicketHistory";
import TicketDetail from "@/pages/TicketDetail";
import NotFound from "@/pages/NotFound";

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-[#313338] overflow-hidden font-sans text-gray-100">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-[#313338]">
        {children}
      </main>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <Layout><Dashboard /></Layout>} />
      <Route path="/history" component={() => <Layout><TicketHistory /></Layout>} />
      {/* TicketDetail has its own internal layout logic to handle full height chat */}
      <Route path="/tickets/:id" component={TicketDetail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster />
      <Router />
    </QueryClientProvider>
  );
}

export default App;
