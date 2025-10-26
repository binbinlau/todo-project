import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useOrderContext } from '../context/OrderContext';
import { Order, Product, Payment, Shipment } from '../types';
import { formatCurrency, formatDate, generateId } from '../utils';

const OrderDetailPage: React.FC = () => {
  const { id: orderId, mode } = useParams<{ id: string; mode?: string }>();
  const navigate = useNavigate();
  const { loadOrderById, updateOrder, addPayment, addShipment } = useOrderContext();
  
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  // 弹窗状态管理
  // 查看记录弹窗状态
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showShipmentModal, setShowShipmentModal] = useState(false);
  // 添加记录弹窗状态
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);
  const [showAddShipmentModal, setShowAddShipmentModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // 表单状态
  const [paymentForm, setPaymentForm] = useState({
    productId: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });
  
  const [shipmentForm, setShipmentForm] = useState({
    productId: '',
    quantity: '',
    date: new Date().toISOString().split('T')[0],
    tracking: ''
  });
  
  useEffect(() => {
    if (orderId) {
      const orderData = loadOrderById(orderId);
      if (orderData) {
        setOrder(orderData);
      }
      setIsLoading(false);
    }
  }, [orderId, loadOrderById]);
  
  if (isLoading) {
    return <div className="loading">加载中...</div>;
  }
  
  if (!order) {
    return <Navigate to="/" />;
  }
  
  // 计算订单统计信息
  const calculateOrderStats = () => {
    let totalPaid = 0;
    let totalShipped = 0;
    
    order.products.forEach(product => {
      totalPaid += product.payments?.reduce((sum, p) => sum + p.amount, 0) || 0;
      totalShipped += product.shipments?.reduce((sum, s) => sum + s.quantity, 0) || 0;
    });
    
    return {
      totalPaid,
      owedAmount: Math.max(0, order.totalAmount - totalPaid),
      totalShipped,
      totalQuantity: order.products.reduce((sum, p) => sum + p.quantity, 0)
    };
  };
  
  const stats = calculateOrderStats();
  
  // 处理添加付款
  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!paymentForm.productId || !paymentForm.amount || !paymentForm.date) {
      alert('请填写完整的付款信息');
      return;
    }
    
    const amount = parseFloat(paymentForm.amount);
    if (isNaN(amount) || amount <= 0) {
      alert('请输入有效的付款金额');
      return;
    }
    
    const product = order.products.find(p => p.id === paymentForm.productId);
    if (product) {
      const productTotal = product.quantity * product.unitPrice;
      const productPaid = product.payments?.reduce((sum, p) => sum + p.amount, 0) || 0;
      
      if (productPaid + amount > productTotal) {
        alert('付款金额不能超过产品总价');
        return;
      }
      
      addPayment(order.id, paymentForm.productId, {
        amount,
        date: paymentForm.date,
        notes: paymentForm.notes
      });
      
      // 重置表单
      setPaymentForm({
        productId: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        notes: ''
      });
      
      // 刷新订单数据
      const updatedOrder = orderId ? loadOrderById(orderId) : null;
      if (updatedOrder) {
        setOrder(updatedOrder);
      }
    }
  };
  
  // 处理添加发货
  const handleAddShipment = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!shipmentForm.productId || !shipmentForm.quantity || !shipmentForm.date) {
      alert('请填写完整的发货信息');
      return;
    }
    
    const quantity = parseInt(shipmentForm.quantity);
    if (isNaN(quantity) || quantity <= 0) {
      alert('请输入有效的发货数量');
      return;
    }
    
    const product = order.products.find(p => p.id === shipmentForm.productId);
    if (product) {
      const productShipped = product.shipments?.reduce((sum, s) => sum + s.quantity, 0) || 0;
      
      if (productShipped + quantity > product.quantity) {
        alert('发货数量不能超过产品总量');
        return;
      }
      
      addShipment(order.id, shipmentForm.productId, {
        quantity,
        date: shipmentForm.date,
        tracking: shipmentForm.tracking
      });
      
      // 重置表单
      setShipmentForm({
        productId: '',
        quantity: '',
        date: new Date().toISOString().split('T')[0],
        tracking: ''
      });
      
      // 刷新订单数据
      const updatedOrder = orderId ? loadOrderById(orderId) : null;
      if (updatedOrder) {
        setOrder(updatedOrder);
      }
    }
  };
  
  return (
    <div className="order-detail-page">
      <header className="detail-header">
        <button onClick={() => navigate('/')} className="back-btn">← 返回订单列表</button>
        <h2 className="detail-title">订单详情</h2>
        <div className="detail-actions">
          <button 
            className="btn-primary btn-sm"
            onClick={() => navigate(`/order/edit/${order.id}`)}
          >
            编辑订单
          </button>
        </div>
      </header>
      
      {/* 订单基本信息 */}
      <section className="detail-section">
        <h3>订单信息</h3>
        <div className="detail-info">
          <div className="detail-field">
            <div className="detail-label">订单编号</div>
            <div className="detail-value">{order.id}</div>
          </div>
          <div className="detail-field">
            <div className="detail-label">客户名称</div>
            <div className="detail-value">{order.customerName}</div>
          </div>
          <div className="detail-field">
            <div className="detail-label">订单日期</div>
            <div className="detail-value">{formatDate(order.orderDate)}</div>
          </div>
          <div className="detail-field">
            <div className="detail-label">总金额</div>
            <div className="detail-value">{formatCurrency(order.totalAmount)}</div>
          </div>
          <div className="detail-field">
            <div className="detail-label">已付款</div>
            <div className="detail-value">{formatCurrency(stats.totalPaid)}</div>
          </div>
          <div className="detail-field">
            <div className="detail-label">待付款</div>
            <div className="detail-value">{formatCurrency(stats.owedAmount)}</div>
          </div>
          <div className="detail-field">
            <div className="detail-label">已发货</div>
            <div className="detail-value">{stats.totalShipped} / {stats.totalQuantity}</div>
          </div>
        </div>
        {order.notes && (
          <div className="detail-field">
            <div className="detail-label">备注</div>
            <div className="detail-value">{order.notes}</div>
          </div>
        )}
      </section>
      
      {/* 产品列表 - 表格样式 */}
      <section className="detail-section">
        <h3>产品列表</h3>
        <div className="table-container">
          <table className="products-table">
            <thead>
              <tr>
                <th>产品图片</th>
                <th>产品名称</th>
                <th>产品原料</th>
                <th>数量</th>
                <th>单价</th>
                <th>小计</th>
                <th>已付款</th>
                <th>待付款</th>
                <th>已发货</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {order.products.map(product => {
                const productPaid = product.payments?.reduce((sum, p) => sum + p.amount, 0) || 0;
                const productShipped = product.shipments?.reduce((sum, s) => sum + s.quantity, 0) || 0;
                const productTotal = product.quantity * product.unitPrice;
                const remainingAmount = productTotal - productPaid;
                
                return (
                  <tr key={product.id}>
                    <td>
                      {product.image ? (
                        <div className="product-image-small">
                          <img src={product.image} alt={product.name} />
                        </div>
                      ) : (
                        <span>-</span>
                      )}
                    </td>
                    <td>{product.name}</td>
                    <td>{product.ingredients || '-'}</td>
                    <td>{product.quantity}</td>
                    <td>{formatCurrency(product.unitPrice)}</td>
                    <td>{formatCurrency(productTotal)}</td>
                    <td>{formatCurrency(productPaid)}</td>
                    <td>{formatCurrency(remainingAmount)}</td>
                    <td>{productShipped} / {product.quantity}</td>
                    <td>
                      <div className="action-buttons">
            <button 
              className="btn-primary btn-sm"
              onClick={() => {
                setSelectedProduct(product);
                setShowPaymentModal(true);
              }}
            >
              查看付款
            </button>
            <button 
              className="btn-primary btn-sm"
              style={{ marginLeft: '4px' }}
              onClick={() => {
                setSelectedProduct(product);
                setShowAddPaymentModal(true);
                // 设置默认产品ID到付款表单
                setPaymentForm(prev => ({ ...prev, productId: product.id }));
              }}
            >
              添加付款
            </button>
            <button 
              className="btn-primary btn-sm"
              style={{ marginLeft: '4px' }}
              onClick={() => {
                setSelectedProduct(product);
                setShowShipmentModal(true);
              }}
            >
              查看发货
            </button>
            <button 
              className="btn-primary btn-sm"
              style={{ marginLeft: '4px' }}
              onClick={() => {
                setSelectedProduct(product);
                setShowAddShipmentModal(true);
                // 设置默认产品ID到发货表单
                setShipmentForm(prev => ({ ...prev, productId: product.id }));
              }}
            >
              添加发货
            </button>
          </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      
          {/* 添加付款弹窗 */}
      {showAddPaymentModal && selectedProduct && (
        <div className="modal-overlay" onClick={() => setShowAddPaymentModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>为 {selectedProduct.name} 添加付款</h3>
              <button 
                className="close-btn" 
                onClick={() => setShowAddPaymentModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={(e) => {
                handleAddPayment(e);
                setShowAddPaymentModal(false);
              }}>
                <div className="form-group">
                  <label>产品</label>
                  <input 
                    type="text" 
                    value={selectedProduct.name}
                    disabled
                  />
                </div>
                <div className="form-group">
                  <label>付款金额</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    min="0"
                    value={paymentForm.amount}
                    onChange={(e) => setPaymentForm(prev => ({ ...prev, amount: e.target.value }))}
                    required
                  />
                  <div className="form-hint">
                    待付款: {formatCurrency(selectedProduct.quantity * selectedProduct.unitPrice - 
                      (selectedProduct.payments?.reduce((sum, p) => sum + p.amount, 0) || 0))}
                  </div>
                </div>
                <div className="form-group">
                  <label>付款日期</label>
                  <input 
                    type="date" 
                    value={paymentForm.date}
                    onChange={(e) => setPaymentForm(prev => ({ ...prev, date: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>备注</label>
                  <input 
                    type="text" 
                    value={paymentForm.notes}
                    onChange={(e) => setPaymentForm(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="添加付款备注（可选）"
                  />
                </div>
                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={() => setShowAddPaymentModal(false)}>
                    取消
                  </button>
                  <button type="submit" className="btn-primary">添加付款</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      
      {/* 添加发货弹窗 */}
      {showAddShipmentModal && selectedProduct && (
        <div className="modal-overlay" onClick={() => setShowAddShipmentModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>为 {selectedProduct.name} 添加发货</h3>
              <button 
                className="close-btn" 
                onClick={() => setShowAddShipmentModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={(e) => {
                handleAddShipment(e);
                setShowAddShipmentModal(false);
              }}>
                <div className="form-group">
                  <label>产品</label>
                  <input 
                    type="text" 
                    value={selectedProduct.name}
                    disabled
                  />
                </div>
                <div className="form-group">
                  <label>发货数量</label>
                  <input 
                    type="number" 
                    min="1"
                    max={selectedProduct.quantity - (selectedProduct.shipments?.reduce((sum, s) => sum + s.quantity, 0) || 0)}
                    value={shipmentForm.quantity}
                    onChange={(e) => setShipmentForm(prev => ({ ...prev, quantity: e.target.value }))}
                    required
                  />
                  <div className="form-hint">
                    可发货: {selectedProduct.quantity - (selectedProduct.shipments?.reduce((sum, s) => sum + s.quantity, 0) || 0)}
                  </div>
                </div>
                <div className="form-group">
                  <label>发货日期</label>
                  <input 
                    type="date" 
                    value={shipmentForm.date}
                    onChange={(e) => setShipmentForm(prev => ({ ...prev, date: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>物流单号</label>
                  <input 
                    type="text" 
                    value={shipmentForm.tracking}
                    onChange={(e) => setShipmentForm(prev => ({ ...prev, tracking: e.target.value }))}
                    placeholder="添加物流单号（可选）"
                  />
                </div>
                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={() => setShowAddShipmentModal(false)}>
                    取消
                  </button>
                  <button type="submit" className="btn-primary">添加发货</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      {/* 付款记录弹窗 */}
      {showPaymentModal && selectedProduct && (
        <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedProduct.name} - 付款记录</h3>
              <button 
                className="close-btn" 
                onClick={() => setShowPaymentModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              {selectedProduct.payments && selectedProduct.payments.length > 0 ? (
                <table className="records-table">
                  <thead>
                    <tr>
                      <th>日期</th>
                      <th>金额</th>
                      <th>备注</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedProduct.payments.map(payment => (
                      <tr key={payment.id}>
                        <td>{formatDate(payment.date)}</td>
                        <td style={{color: 'var(--success-color)', fontWeight: 'bold'}}>
                          {formatCurrency(payment.amount)}
                        </td>
                        <td>{payment.notes || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state">
                  <p>暂无付款记录</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* 发货记录弹窗 */}
      {showShipmentModal && selectedProduct && (
        <div className="modal-overlay" onClick={() => setShowShipmentModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedProduct.name} - 发货记录</h3>
              <button 
                className="close-btn" 
                onClick={() => setShowShipmentModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              {selectedProduct.shipments && selectedProduct.shipments.length > 0 ? (
                <table className="records-table">
                  <thead>
                    <tr>
                      <th>日期</th>
                      <th>数量</th>
                      <th>物流单号</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedProduct.shipments.map(shipment => (
                      <tr key={shipment.id}>
                        <td>{formatDate(shipment.date)}</td>
                        <td style={{color: 'var(--info-color)', fontWeight: 'bold'}}>
                          {shipment.quantity} 件
                        </td>
                        <td>{shipment.tracking || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state">
                  <p>暂无发货记录</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetailPage;