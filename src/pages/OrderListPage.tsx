import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useOrderContext } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';
import { Order, OrderStatus } from '../types';
import { formatCurrency, formatDate, getOrderStatus, getOrderStatusText, calculateOrderStats } from '../utils';

const OrderListPage: React.FC = () => {
  const { orders, deleteOrder } = useOrderContext();
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };
  
  // 获取订单统计信息
  const stats = calculateOrderStats(orders);
  
  // 过滤订单
  const filteredOrders = orders.filter(order => {
    const matchesStatus = statusFilter === 'all' || getOrderStatus(order) === statusFilter;
    const matchesSearch = searchTerm === '' || 
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });
  
  // 处理删除订单
  const handleDeleteOrder = (orderId: string) => {
    if (window.confirm('确定要删除这个订单吗？')) {
      deleteOrder(orderId);
    }
  };
  
  return (
    <div className="order-list-page">
      <header className="page-header">
        <div className="header-left">
          <h1 className="page-title">订单管理系统</h1>
          {user && <span className="user-info">当前用户: {user}</span>}
        </div>
        <div className="header-actions">
          <button className="btn-primary btn-sm" onClick={handleLogout}>退出登录</button>
        </div>
      </header>
      
      {/* 统计卡片 */}
      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.totalOrders}</div>
          <div className="stat-label">总订单数</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.pendingOrders}</div>
          <div className="stat-label">未完成订单</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{formatCurrency(stats.totalRevenue)}</div>
          <div className="stat-label">总收入</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{formatCurrency(stats.owedAmount)}</div>
          <div className="stat-label">待收款</div>
        </div>
      </section>
      
      {/* 过滤和搜索 */}
      <section className="search-filter">
        <div className="search-input">
          <input
            type="text"
            placeholder="搜索订单号或客户名称"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-select">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">全部订单</option>
            <option value="pending">未完成</option>
            <option value="completed">已完成</option>
          </select>
        </div>
      </section>
      
      {/* 订单列表 */}
      <section className="orders">
          <div className="orders-header">
            <h2 className="page-title">订单列表</h2>
            <div className="header-actions">
              <Link to="/logs" className="btn btn-secondary">查看操作日志</Link>
              <Link to="/order/new" className="btn btn-red">添加订单</Link>
            </div>
          </div>
        <div className="order-list">
          {filteredOrders.length === 0 ? (
            <div className="empty-state">
              <h3>暂无订单记录</h3>
              <p>点击"添加新订单"按钮创建您的第一个订单</p>
              <Link to="/order/new" className="btn-red">添加订单</Link>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>订单编号</th>
                  <th>客户名称</th>
                  <th>订单日期</th>
                  <th>总金额</th>
                  <th>状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(order => {
                  const status = getOrderStatus(order);
                  return (
                    <tr key={order.id}>
                      <td>{order.id}</td>
                      <td>{order.customerName}</td>
                      <td>{formatDate(order.orderDate)}</td>
                      <td>{formatCurrency(order.totalAmount)}</td>
                      <td>
                        <span className={`status-badge ${status}`}>
                          {getOrderStatusText(status)}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <Link to={`/order/${order.id}`} className="btn-secondary btn-sm">查看</Link>
                          <Link to={`/order/edit/${order.id}`} className="btn-primary btn-sm">编辑</Link>
                          <button 
                            className="btn-danger btn-sm"
                            onClick={() => handleDeleteOrder(order.id)}
                          >
                            删除
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
};

export default OrderListPage;