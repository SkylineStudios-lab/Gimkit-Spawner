import { Link, useLocation } from "wouter";
import { Cpu, Settings, Terminal, Activity } from "lucide-react";

export default function Navigation() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: Activity },
    { href: "/", label: "Bots", icon: Cpu },
    { href: "/", label: "Console", icon: Terminal },
    { href: "/", label: "Settings", icon: Settings },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        <div className="flex items-center space-x-8">
          <div className="flex items-center space-x-2">
            <div className="bg-violet-600 p-2 rounded-lg text-white">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="font-semibold text-slate-900 tracking-tight">Gimkit Manager</span>
          </div>
          
          <nav className="flex space-x-1">
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              const isActive = location === item.href && idx === 0;
              return (
                <Link
                  key={idx}
                  href={item.href}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-violet-50 text-violet-700"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-violet-600" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
