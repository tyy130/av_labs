import { useVenture } from '@/state/store';

export const ActionConsole = () => {
  const { state, dispatch } = useVenture();

  const handleStart = () => {
    dispatch({ type: 'START_VENTURE', payload: {}, timestamp: Date.now() });
    dispatch({ 
      type: 'ADD_LOG', 
      payload: { id: Date.now().toString(), level: 'info', message: 'Venture protocols initiated.', timestamp: Date.now() }, 
      timestamp: Date.now() 
    });
  };

  const handleStop = () => {
    dispatch({ type: 'STOP_VENTURE', payload: {}, timestamp: Date.now() });
    dispatch({ 
      type: 'ADD_LOG', 
      payload: { id: Date.now().toString(), level: 'warn', message: 'Venture protocols paused by operator.', timestamp: Date.now() }, 
      timestamp: Date.now() 
    });
  };

  const handleNextDay = () => {
    dispatch({ type: 'NEXT_DAY', payload: {}, timestamp: Date.now() });
    dispatch({ 
      type: 'ADD_LOG', 
      payload: { id: Date.now().toString(), level: 'info', message: `Manual Override: Advanced to Day ${state.day + 1}`, timestamp: Date.now() }, 
      timestamp: Date.now() 
    });
  };

  const handleRestockMachine = () => {
    dispatch({ type: 'RESTOCK_MACHINE', payload: {}, timestamp: Date.now() });
  };

  const handleBuyInventory = (productId: string, name: string, cost: number) => {
    dispatch({ 
      type: 'BUY_INVENTORY', 
      payload: { productId, name, quantity: 20, cost }, 
      timestamp: Date.now() 
    });
  };

  return (
    <div className="bg-gray-900 p-6 rounded-lg shadow-sm border border-gray-800">
      <h2 className="text-lg font-semibold mb-4 text-gray-200">Command Center</h2>
      <div className="flex flex-col gap-3">
        <button
          onClick={handleStart}
          disabled={state.status === 'running'}
          className={`w-full py-3 px-4 rounded font-medium transition-all flex items-center justify-center gap-2 ${
            state.status === 'running'
              ? 'bg-green-900/30 text-green-500 cursor-not-allowed border border-green-900/50'
              : 'bg-green-600 text-white hover:bg-green-500 shadow-sm hover:shadow-green-900/20'
          }`}
        >
          <span className="text-xl">▶</span> Initialize Venture
        </button>
        <button
          onClick={handleStop}
          disabled={state.status !== 'running'}
          className={`w-full py-3 px-4 rounded font-medium transition-all flex items-center justify-center gap-2 ${
            state.status !== 'running'
              ? 'bg-gray-800 text-gray-600 cursor-not-allowed border border-gray-700'
              : 'bg-red-600 text-white hover:bg-red-500 shadow-sm hover:shadow-red-900/20'
          }`}
        >
          <span className="text-xl">⏹</span> Halt Operations
        </button>
      </div>
      
      <div className="mt-6 pt-6 border-t border-gray-800">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Debug Actions</h3>
        <div className="grid grid-cols-1 gap-2">
          <button 
            onClick={handleNextDay}
            className="text-sm bg-blue-900/20 hover:bg-blue-900/40 text-blue-400 py-2 px-3 rounded border border-blue-900/50 transition-colors flex items-center justify-center gap-2"
          >
            <span>⏭</span> Force Next Day
          </button>
        </div>
        
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 mt-4">Inventory Actions</h3>
        <div className="grid grid-cols-1 gap-2">
          <button 
            onClick={handleRestockMachine}
            className="text-xs bg-indigo-900/20 hover:bg-indigo-900/40 text-indigo-400 py-2 px-3 rounded border border-indigo-900/50 transition-colors"
          >
            Restock Machine (Warehouse → Front)
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => handleBuyInventory('coke', 'Cola', 0.50)}
              className="text-xs bg-emerald-900/20 hover:bg-emerald-900/40 text-emerald-400 py-2 px-3 rounded border border-emerald-900/50 transition-colors"
            >
              Buy Cola (20x)
            </button>
            <button 
              onClick={() => handleBuyInventory('chips', 'Chips', 0.40)}
              className="text-xs bg-amber-900/20 hover:bg-amber-900/40 text-amber-400 py-2 px-3 rounded border border-amber-900/50 transition-colors"
            >
              Buy Chips (20x)
            </button>
          </div>
        </div>

        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 mt-4">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-2">
          <button className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-400 py-2 px-3 rounded border border-gray-700 transition-colors">
            Generate Report
          </button>
          <button className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-400 py-2 px-3 rounded border border-gray-700 transition-colors">
            Audit Ledger
          </button>
        </div>
      </div>
    </div>
  );
};

