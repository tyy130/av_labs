import { VentureProvider } from '@/state/store';
import { Dashboard } from '@/ui/modules/dashboard/Dashboard';
import { LogInspector } from '@/ui/modules/logInspector/LogInspector';
import { ActionConsole } from '@/ui/modules/actionConsole/ActionConsole';
import { SimulationEngine } from '@/engine/SimulationEngine';
import { AgentBrain } from '@/engine/AgentBrain';

function App() {
  return (
    <VentureProvider>
      <SimulationEngine />
      <AgentBrain />
      <div className="min-h-screen bg-gray-950 text-gray-100 font-sans">
        <header className="bg-gray-900 border-b border-gray-800 p-6 shadow-md">
          <div className="container mx-auto flex justify-between items-center">
            <h1 className="text-2xl font-bold tracking-tight text-white">Agentic Venture Lab</h1>
            <span className="text-xs uppercase tracking-widest text-gray-500">v0.2.0-beta</span>
          </div>
        </header>
        <main className="container mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-3">
            <Dashboard />
          </div>
          <div className="lg:col-span-1 space-y-6">
            <ActionConsole />
            <div className="bg-gray-900 p-6 rounded-lg shadow-sm border border-gray-800">
              <h2 className="text-lg font-semibold mb-4 text-gray-200">System Status</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Uptime</span>
                  <span className="font-mono text-emerald-400">00:12:43</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">CPU Load</span>
                  <span className="font-mono text-blue-400">12%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Memory</span>
                  <span className="font-mono text-purple-400">1.2 GB</span>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-2">
            <LogInspector />
          </div>
        </main>
      </div>
    </VentureProvider>
  );
}

export default App;
