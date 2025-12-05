import { useVenture } from '@/state/store';

export const Dashboard = () => {
  const { state } = useVenture();

  const machineCount = state.inventory.machine.reduce((acc, item) => acc + item.quantity, 0);
  const machineCapacity = state.inventory.machine.reduce((acc, item) => acc + item.capacity, 0);
  const unreadEmails = state.emails.filter(e => !e.read).length;

  return (
    <div className="space-y-6">
      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gray-900 p-6 rounded-lg shadow-sm border border-gray-800 flex flex-col">
          <span className="text-sm font-medium text-gray-400 uppercase tracking-wider">Venture Status</span>
          <div className="mt-2 flex items-center gap-2">
            <span className={`h-3 w-3 rounded-full ${
              state.status === 'running' ? 'bg-emerald-500 animate-pulse' : 
              state.status === 'paused' ? 'bg-yellow-500' : 'bg-gray-600'
            }`}></span>
            <span className="text-2xl font-bold capitalize text-white">{state.status}</span>
          </div>
        </div>

        <div className="bg-gray-900 p-6 rounded-lg shadow-sm border border-gray-800 flex flex-col">
          <span className="text-sm font-medium text-gray-400 uppercase tracking-wider">Treasury Balance</span>
          <div className="mt-2">
            <span className={`text-2xl font-bold ${state.ledger.balance < 0 ? 'text-red-400' : 'text-white'}`}>
              ${state.ledger.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        <div className="bg-gray-900 p-6 rounded-lg shadow-sm border border-gray-800 flex flex-col">
          <span className="text-sm font-medium text-gray-400 uppercase tracking-wider">Simulation Day</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">Day {state.day}</span>
            <span className="text-sm text-gray-500">
              {unreadEmails > 0 ? `${unreadEmails} unread emails` : 'No new mail'}
            </span>
          </div>
        </div>

        <div className="bg-gray-900 p-6 rounded-lg shadow-sm border border-gray-800 flex flex-col">
          <span className="text-sm font-medium text-gray-400 uppercase tracking-wider">Machine Stock</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl font-bold ${machineCount === 0 ? 'text-red-400' : 'text-white'}`}>
              {machineCount} / {machineCapacity}
            </span>
            <span className="text-sm text-gray-500">items</span>
          </div>
        </div>
      </div>

      {/* Inventory Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Machine Inventory */}
        <div className="bg-gray-900 rounded-lg shadow-sm border border-gray-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-800 bg-gray-900/50">
            <h3 className="text-lg font-medium text-white">Vending Machine (Front)</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {state.inventory.machine.map((slot) => (
                <div key={slot.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-md border border-gray-700">
                  <div>
                    <div className="font-medium text-gray-200">{slot.name}</div>
                    <div className="text-sm text-gray-400">${slot.price.toFixed(2)}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${slot.quantity < 5 ? 'bg-red-500' : 'bg-blue-500'}`} 
                        style={{ width: `${(slot.quantity / slot.capacity) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-mono font-medium w-12 text-right text-gray-300">
                      {slot.quantity}/{slot.capacity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Warehouse Inventory */}
        <div className="bg-gray-900 rounded-lg shadow-sm border border-gray-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-800 bg-gray-900/50">
            <h3 className="text-lg font-medium text-white">Warehouse (Back)</h3>
          </div>
          <div className="p-6">
            {state.inventory.warehouse.length === 0 ? (
              <div className="text-center py-8 text-gray-500 italic">Warehouse is empty</div>
            ) : (
              <div className="space-y-4">
                {state.inventory.warehouse.map((slot) => (
                  <div key={slot.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-md border border-gray-700">
                    <div>
                      <div className="font-medium text-gray-200">{slot.name}</div>
                      <div className="text-sm text-gray-500">Restock Supply</div>
                    </div>
                    <span className="text-sm font-mono font-medium">
                      {slot.quantity} units
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

