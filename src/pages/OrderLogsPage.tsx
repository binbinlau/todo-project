import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLogContext } from '../context/LogContext';
import { formatDate } from '../utils';
import { OperationLog } from '../types';

// 变更详情切换组件
interface ChangeDetailsToggleProps {
  log: OperationLog;
  formatChanges: (changes?: OperationLog['changes']) => JSX.Element[];
}

const ChangeDetailsToggle: React.FC<ChangeDetailsToggleProps> = ({ log, formatChanges }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasChanges = log.changes && log.changes.length > 0;
  
  return (
    <div className="change-details-container">
      <button 
        className={`change-toggle-btn ${hasChanges ? 'has-changes' : ''}`}
        onClick={() => hasChanges && setIsExpanded(!isExpanded)}
        disabled={!hasChanges}
      >
        {hasChanges ? (
          isExpanded ? '收起变更内容' : '显示变更内容'
        ) : (
          '无变更内容'
        )}
      </button>
      
      {isExpanded && (
        <div className="change-details-panel">
          <div className="change-details-header">
            <h4>详细变更</h4>
            <button 
              className="close-btn"
              onClick={() => setIsExpanded(false)}
              aria-label="关闭"
            >
              ×
            </button>
          </div>
          <div className="change-details-content">
            {formatChanges(log.changes)}
          </div>
        </div>
      )}
    </div>
  );
};

const OrderLogsPage: React.FC = () => {
  const navigate = useNavigate();
  const { logs } = useLogContext();
  const [filteredLogs, setFilteredLogs] = useState<OperationLog[]>(logs);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState('all');
  const [selectedOperation, setSelectedOperation] = useState('all');
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  });

  // 获取所有唯一的用户名
  const uniqueUsers = Array.from(new Set(logs.map(log => log.user)));

  // 获取所有唯一的操作类型
  const uniqueOperations = Array.from(new Set(logs.map(log => log.operation)));

  // 过滤日志
  useEffect(() => {
    let filtered = logs;

    // 按搜索词过滤
    if (searchTerm) {
      filtered = filtered.filter(log =>
        log.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.orderInfo?.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.orderInfo?.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 按用户过滤
    if (selectedUser !== 'all') {
      filtered = filtered.filter(log => log.user === selectedUser);
    }

    // 按操作类型过滤
    if (selectedOperation !== 'all') {
      filtered = filtered.filter(log => log.operation === selectedOperation);
    }

    // 按日期范围过滤
    if (dateRange.start) {
      filtered = filtered.filter(log => new Date(log.timestamp) >= new Date(dateRange.start));
    }

    if (dateRange.end) {
      // 设置结束日期为当天的最后一刻
      const endDate = new Date(dateRange.end);
      endDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(log => new Date(log.timestamp) <= endDate);
    }

    setFilteredLogs(filtered);
  }, [logs, searchTerm, selectedUser, selectedOperation, dateRange]);

  // 获取操作类型的中文名称
  const getOperationName = (operation: string): string => {
    const operationMap: Record<string, string> = {
      'create_order': '创建订单',
      'update_order': '更新订单',
      'delete_order': '删除订单',
      'add_payment': '添加付款',
      'add_shipment': '添加发货'
    };
    return operationMap[operation] || operation;
  };

  // 格式化变更内容为可读格式
  const formatChanges = (changes?: OperationLog['changes']): JSX.Element[] => {
    if (!changes || changes.length === 0) {
      return [<div key="empty" className="change-item">无变更内容</div>];
    }
    
    return changes.map((change, index) => {
      // 处理值的显示
      const formatValue = (value: any): string => {
        if (value === null) return 'null';
        if (value === undefined) return 'undefined';
        if (typeof value === 'object') {
          try {
            return JSON.stringify(value, null, 2);
          } catch {
            return String(value);
          }
        }
        return String(value);
      };

      if (change.oldValue === undefined) {
        // 新增的字段
        return (
          <div key={index} className="change-item add-change">
            <span className="change-field">{change.field}</span>
            <span className="change-action">添加了:</span>
            <pre className="change-value">{formatValue(change.newValue)}</pre>
          </div>
        );
      } else if (change.newValue === undefined) {
        // 删除的字段
        return (
          <div key={index} className="change-item delete-change">
            <span className="change-field">{change.field}</span>
            <span className="change-action">删除了:</span>
            <pre className="change-value">{formatValue(change.oldValue)}</pre>
          </div>
        );
      } else {
        // 修改的字段
        return (
          <div key={index} className="change-item update-change">
            <div className="change-header">
              <span className="change-field">{change.field}</span>
              <span className="change-action">修改为:</span>
            </div>
            <div className="change-values">
              <div className="old-value">
                <span className="value-label">旧值:</span>
                <pre>{formatValue(change.oldValue)}</pre>
              </div>
              <div className="arrow">→</div>
              <div className="new-value">
                <span className="value-label">新值:</span>
                <pre>{formatValue(change.newValue)}</pre>
              </div>
            </div>
          </div>
        );
      }
    });
  };

  return (
    <div className="order-logs-page">
      <header className="page-header">
        <div className="header-left">
          <button 
            className="back-btn"
            onClick={() => navigate(-1)}
            aria-label="返回"
          >
            ← 返回
          </button>
          <h1 className="page-title">操作日志记录</h1>
        </div>
      </header>

      {/* 过滤和搜索 */}
      <section className="logs-filters">
        <div className="search-input">
          <input
            type="text"
            placeholder="搜索订单号、客户名称、产品名称或操作描述"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filters-row">
          <div className="filter-select">
            <label>操作用户：</label>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
            >
              <option value="all">全部用户</option>
              {uniqueUsers.map(user => (
                <option key={user} value={user}>{user}</option>
              ))}
            </select>
          </div>

          <div className="filter-select">
            <label>操作类型：</label>
            <select
              value={selectedOperation}
              onChange={(e) => setSelectedOperation(e.target.value)}
            >
              <option value="all">全部操作</option>
              {uniqueOperations.map(op => (
                <option key={op} value={op}>{getOperationName(op)}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="date-range">
          <div className="date-input">
            <label>开始日期：</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            />
          </div>
          <div className="date-input">
            <label>结束日期：</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            />
          </div>
        </div>

        <div className="filter-actions">
          <button 
            className="btn-secondary" 
            onClick={() => {
              setSearchTerm('');
              setSelectedUser('all');
              setSelectedOperation('all');
              setDateRange({ start: '', end: '' });
            }}
          >
            重置过滤条件
          </button>
        </div>
      </section>

      {/* 日志列表 */}
      <section className="logs-list">
        <h2>操作日志记录 ({filteredLogs.length})</h2>
        {filteredLogs.length === 0 ? (
          <div className="empty-state">
            <p>没有找到符合条件的操作日志</p>
          </div>
        ) : (
          <table className="logs-table">
            <thead>
              <tr>
                <th>操作时间</th>
                <th>操作人</th>
                <th>操作类型</th>
                <th>订单编号</th>
                <th>订单信息</th>
                <th>操作描述</th>
                <th>变更内容</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map(log => (
                <tr key={log.id}>
                  <td>{formatDate(log.timestamp)}</td>
                  <td>{log.user}</td>
                  <td>
                    <span className={`operation-badge ${log.operation}`}>
                      {getOperationName(log.operation)}
                    </span>
                  </td>
                  <td>{log.orderId}</td>
                  <td>
                    {log.orderInfo?.customerName && `客户: ${log.orderInfo.customerName}`}<br />
                    {log.orderInfo?.productName && `产品: ${log.orderInfo.productName}`}
                  </td>
                  <td>{log.description}</td>
                  <td className="changes-cell">
                    <div className="changes-detail">
                      <ChangeDetailsToggle log={log} formatChanges={formatChanges} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
};

export default OrderLogsPage;