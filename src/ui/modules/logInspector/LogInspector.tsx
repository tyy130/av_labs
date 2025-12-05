import { useVenture } from '@/state/store';

export const LogInspector = () => {
  const { state } = useVenture();

  // Show newest logs first
  const reversedLogs = [...state.logs].reverse();

  return (
    <div className="bg-gray-900 rounded-lg shadow-sm border border-gray-800 h-full flex flex-col">
      <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-900 rounded-t-lg">
        <h2 className="text-lg font-semibold text-gray-200">System Logs</h2>
        <span className="text-xs font-mono text-gray-500">{state.logs.length} events</span>
      </div>
      <div className="p-0 overflow-y-auto h-96 bg-black font-mono text-sm rounded-b-lg">
        <div className="flex flex-col p-4 space-y-1">
          {reversedLogs.map((log) => (
            <div key={log.id} className="flex gap-3 hover:bg-gray-900 p-1 rounded transition-colors">
              <span className="text-gray-600 shrink-0">
                {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
              <span className={`font-bold shrink-0 w-16 text-center uppercase text-xs py-0.5 rounded ${
                log.level === 'error' ? 'bg-red-900/50 text-red-200 border border-red-900' : 
                log.level === 'warn' ? 'bg-yellow-900/50 text-yellow-200 border border-yellow-900' : 
                'bg-blue-900/50 text-blue-200 border border-blue-900'
              }`}>
                {log.level}
              </span>
              <span className="text-gray-300 break-all">{log.message}</span>
            </div>
          ))}
          {reversedLogs.length === 0 && (
            <div className="text-gray-600 italic text-center py-8">No logs recorded.</div>
          )}
        </div>
      </div>
    </div>
  );
};
