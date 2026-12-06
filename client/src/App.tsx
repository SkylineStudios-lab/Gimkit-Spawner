import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Navigation from "@/components/navigation";

function Router() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Switch>
          <Route path="/" component={Home} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
```[cite: 2]

---

### 2. `client/src/components/navigation.tsx`
*Updated to remove the Map Editor navigation link and style the header with the clean purple/white theme.*

```tsx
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
              const isActive = location === item.href && idx === 0; // Simplified active check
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
```[cite: 2]

---

### 3. `client/src/index.css`
*Add these theme utility tweaks to support the exact purple, white, and gray styling aesthetic.*

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 210 40% 98%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --primary: 262.1 83.3% 57.8%;
    --primary-foreground: 210 40% 98%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --border: 214.3 31.8% 91.4%;
  }
}

body {
  background-color: hsl(var(--background));
  color: hsl(var(--foreground));
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
}
```[cite: 2]

---

### Cleanup Checklist
To completely remove the Map Editor:
1. Delete the file located at `client/src/pages/map-editor.tsx`.
2. (Optional) If you have any backend services or API routes specifically for the map editor (such as `server/services/gimkit-creative.ts`), you can safely delete them if they are no longer needed by your bot spawner logic.
