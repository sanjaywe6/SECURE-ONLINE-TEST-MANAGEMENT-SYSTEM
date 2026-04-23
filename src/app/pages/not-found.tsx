import { useNavigate } from "react-router-dom";
import { AlertTriangle, Home } from "lucide-react";
import { Button } from "../components/ui/button";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-6">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-24 h-24 bg-[#C62828]/10 rounded-full mb-6">
          <AlertTriangle className="w-12 h-12 text-[#C62828]" />
        </div>
        <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Page Not Found</h2>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          The page you are looking for does not exist or has been moved. Please check the URL or
          return to the homepage.
        </p>
        <div className="flex gap-4 justify-center">
          <Button onClick={() => navigate("/")} className="bg-[#0B3D91] hover:bg-[#0B3D91]/90">
            <Home className="w-4 h-4 mr-2" />
            Go to Login
          </Button>
          <Button onClick={() => navigate(-1)} variant="outline">
            Go Back
          </Button>
        </div>
      </div>
    </div>
  );
}
