import * as fs from 'fs';
import * as path from 'path';

type LogLevel = 'info' | 'error' | 'warn' | 'debug';

class Logger {
  private logFilePath: string;

  constructor() {
    this.logFilePath = path.join(__dirname, '..', 'logs.txt');
  }

  private getTimestamp(): string {
    return new Date().toISOString();
  }

  private formatMessage(level: LogLevel, message: string): string {
    return `[${this.getTimestamp()}] [${level.toUpperCase()}] ${message}\n`;
  }

  private writeToFile(message: string): void {
    fs.appendFileSync(this.logFilePath, message);
  }

  info(message: string): void {
    this.writeToFile(this.formatMessage('info', message));
  }

  error(message: string): void {
    this.writeToFile(this.formatMessage('error', message));
  }

  warn(message: string): void {
    this.writeToFile(this.formatMessage('warn', message));
  }

  debug(message: string): void {
    if (process.env.NODE_ENV !== 'production') {
      this.writeToFile(this.formatMessage('debug', message));
    }
  }
}

const logger = new Logger();
export default logger; 