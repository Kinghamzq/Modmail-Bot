import { Link } from "wouter";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#313338] p-4">
      <div className="bg-[#2b2d31] border border-[#1e1f22] p-8 rounded-lg shadow-xl max-w-md w-full text-center">
        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Page Not Found</h1>
        <p className="text-gray-400 mb-6">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link href="/">
          <button className="bg-primary hover:bg-primary/90 text-white font-medium px-6 py-2 rounded-md transition-colors w-full">
            Return Home
          </button>
        </Link>
      </div>
    </div>
  );
}
