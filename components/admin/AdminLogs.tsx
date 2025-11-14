import React, { useState, useMemo } from 'react';
import { LogEntry, LogType } from '../../types';

interface AdminLogsProps {
    logs: LogEntry[];
}

const AdminLogs: React.FC<AdminLogsProps> = ({ logs }) => {
    const [filter, setFilter] = useState<LogType | 'ALL'>('ALL');

    const filteredLogs = useMemo(() => {
        if (filter === 'ALL') {
            return logs;
        }
        return logs.filter(log => log.type === filter);
    }, [logs, filter]);
    
    const getLogTypeColor = (type: LogType) => {
        switch(type) {
            case LogType.SUCCESS: return 'text-success';
            case LogType.WARN: return 'text-warning';
            case LogType.ERROR: return 'text-error';
            case LogType.INFO: return 'text-accent';
            default: return 'text-slate-600';
        }
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex space-x-2 mb-4">
                <button onClick={() => setFilter('ALL')} className={`px-3 py-1 text-sm rounded-full ${filter === 'ALL' ? 'bg-secondary text-white' : 'bg-orange-200'}`}>All</button>
                {Object.values(LogType).map(type => (
                     <button key={type} onClick={() => setFilter(type)} className={`px-3 py-1 text-sm rounded-full ${filter === type ? 'bg-secondary text-white' : 'bg-orange-200'}`}>{type}</button>
                ))}
            </div>
            <div className="font-mono text-xs bg-secondary-dark text-white p-4 rounded-md h-96 overflow-y-auto">
                {filteredLogs.map(log => (
                    <div key={log.id} className="flex">
                        <span className="text-slate-500 mr-4 flex-shrink-0">{log.timestamp.toLocaleTimeString()}</span>
                        <span className={`${getLogTypeColor(log.type)} font-bold mr-2 flex-shrink-0`}>[{log.type}]</span>
                        <span className="text-slate-300 whitespace-pre-wrap">{log.message}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminLogs;