import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { OperationLog, OperationType } from '../types';
import { generateId } from '../utils';
import { useAuth } from './AuthContext';

interface LogContextType {
  logs: OperationLog[];
  addLog: (
    operation: OperationType,
    orderId: string,
    description: string,
    orderInfo?: OperationLog['orderInfo'],
    changes?: OperationLog['changes']
  ) => void;
  getOrderLogs: (orderId: string) => OperationLog[];
  getUserLogs: (username: string) => OperationLog[];
  clearLogs: () => void;
}

const LogContext = createContext<LogContextType | undefined>(undefined);

export const useLogContext = () => {
  const context = useContext(LogContext);
  if (!context) {
    throw new Error('useLogContext must be used within LogProvider');
  }
  return context;
};

interface LogProviderProps {
  children: ReactNode;
}

export const LogProvider: React.FC<LogProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [logs, setLogs] = useState<OperationLog[]>(() => {
    const savedLogs = localStorage.getItem('operationLogs');
    return savedLogs ? JSON.parse(savedLogs) : [];
  });
  
  // 保存日志到本地存储
  useEffect(() => {
    localStorage.setItem('operationLogs', JSON.stringify(logs));
  }, [logs]);
  
  // 添加操作日志
  const addLog = (
    operation: OperationType,
    orderId: string,
    description: string,
    orderInfo?: OperationLog['orderInfo'],
    changes?: OperationLog['changes']
  ) => {
    if (!user) return;
    
    const newLog: OperationLog = {
      id: generateId(),
      timestamp: new Date().toISOString(),
      user,
      operation,
      orderId,
      orderInfo,
      changes,
      description
    };
    
    setLogs(prevLogs => [newLog, ...prevLogs]); // 新日志放在前面
  };
  
  // 获取指定订单的操作日志
  const getOrderLogs = (orderId: string): OperationLog[] => {
    return logs.filter(log => log.orderId === orderId);
  };
  
  // 获取指定用户的操作日志
  const getUserLogs = (username: string): OperationLog[] => {
    return logs.filter(log => log.user === username);
  };
  
  // 清除所有日志（谨慎使用）
  const clearLogs = () => {
    setLogs([]);
  };
  
  const value: LogContextType = {
    logs,
    addLog,
    getOrderLogs,
    getUserLogs,
    clearLogs
  };
  
  return (
    <LogContext.Provider value={value}>
      {children}
    </LogContext.Provider>
  );
};
