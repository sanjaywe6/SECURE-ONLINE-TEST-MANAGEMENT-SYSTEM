import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Lock, Mail, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card } from "../components/ui/card";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaText, setCaptchaText] = useState("");
  const [captchaId, setCaptchaId] = useState("");
  const [generatedCaptcha, setGeneratedCaptcha] = useState(". . .");

  const loadCaptcha = async () => {
    try {
      const res = await fetch("/api/captcha");
      const data = await res.json();
      setCaptchaId(data.id);
      setGeneratedCaptcha(data.text);
    } catch (e) {
      console.error("Could not load captcha");
    }
  };

  useEffect(() => {
    loadCaptcha();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role: "admin", captchaId, captcha: captchaText }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/admin/dashboard");
      } else {
        alert("Login failed: " + data.error);
        loadCaptcha();
      }
    } catch (e) {
      alert("Network error. Is backend running?");
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col">
      <header className="bg-[#0B3D91] text-white py-4 px-6 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Shield className="w-10 h-10" />
            <div>
              <h1 className="text-2xl font-semibold">SECURE ONLINE TEST MANAGEMENT SYSTEM</h1>
              <p className="text-sm opacity-90">Administration Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <ShieldCheck className="w-5 h-5 text-green-400" />
            <span>Secure Admin Access</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <Card className="w-full max-w-md p-8 shadow-lg">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#C62828]/10 rounded-full mb-4">
              <ShieldCheck className="w-8 h-8 text-[#C62828]" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900">Admin / Teacher Login</h2>
            <p className="text-gray-600 mt-2">Authorized personnel only</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Admin Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter admin email"
                  className="pl-10 border-gray-300"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  className="pl-10 pr-10 border-gray-300"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="captcha">CAPTCHA Verification</Label>
              <div className="flex gap-3 items-center">
                <div className="flex-1">
                  <div className="bg-gray-200 border border-gray-300 rounded p-3 mb-2 text-center">
                    <span className="font-mono text-2xl font-bold tracking-wider text-gray-700 select-none">
                      {generatedCaptcha}
                    </span>
                  </div>
                  <Input
                    id="captcha"
                    type="text"
                    placeholder="Enter CAPTCHA"
                    value={captchaText}
                    onChange={(e) => setCaptchaText(e.target.value)}
                    className="border-gray-300"
                    required
                  />
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full bg-[#C62828] hover:bg-[#C62828]/90">
              Login
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => navigate("/")}
              className="text-gray-600 hover:text-[#0B3D91] text-sm"
            >
              Back to Student Login
            </button>
          </div>

          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded">
            <p className="text-sm text-red-700">
              <strong>Warning:</strong> Unauthorized access attempts will be logged and reported.
            </p>
          </div>
        </Card>
      </main>

      <footer className="bg-white border-t py-4 px-6">
        <div className="max-w-7xl mx-auto text-center text-sm text-gray-600">
          <p>© 2026 All rights reserved. Developed and Maintained by <a href="https://github.com/sanjaywe6">Sanjay Gupta</a></p>
        </div>
      </footer>
    </div>
  );
}
