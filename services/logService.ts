import { LogEntry, LogType } from '../types';

export class LogService {
    private logs: LogEntry[] = [];
    private nextId = 1;

    constructor() {
        this.log("Log service initialized.", LogType.INFO);
    }

    public log(message: string, type: LogType): LogEntry {
        const newLog: LogEntry = {
            id: this.nextId++,
            timestamp: new Date(),
            type,
            message,
        };
        this.logs.unshift(newLog); // Add to the beginning of the array
        if (this.logs.length > 200) { // Keep log size manageable
            this.logs.pop();
        }
        return newLog;
    }

    public getLogs(): LogEntry[] {
        return this.logs;
    }
}
