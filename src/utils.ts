import { Order, OrderStatus } from './types';

// 生成唯一ID
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
};

// 格式化日期
export const formatDate = (dateString: string | undefined | null): string => {
  if (!dateString) {
    return '未指定日期';
  }
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    return '无效日期';
  }
  
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

// 格式化金额
export const formatCurrency = (amount: number | string | undefined | null): string => {
  const numAmount = parseFloat(amount as string) || 0;
  return '¥' + numAmount.toFixed(2);
};

// 获取订单状态
export const getOrderStatus = (order: Order): OrderStatus => {
  try {
    if (!order.products || order.products.length === 0) {
      return 'pending';
    }
    
    const allCompleted = order.products.every(product => {
      // 计算已付款金额
      const totalPaid = product.payments?.reduce((sum, payment) => sum + payment.amount, 0) || 0;
      const productTotal = product.quantity * product.unitPrice;
      
      // 计算已发货数量
      const totalShipped = product.shipments?.reduce((sum, shipment) => sum + shipment.quantity, 0) || 0;
      
      // 产品完全完成的条件：已付款且已发货
      return totalPaid >= productTotal && totalShipped >= product.quantity;
    });
    
    if (allCompleted) {
      return 'completed';
    }
    
    // 检查是否有部分完成
    const hasPartial = order.products.some(product => {
      const totalPaid = product.payments?.reduce((sum, payment) => sum + payment.amount, 0) || 0;
      const productTotal = product.quantity * product.unitPrice;
      const totalShipped = product.shipments?.reduce((sum, shipment) => sum + shipment.quantity, 0) || 0;
      
      return totalPaid > 0 || totalShipped > 0;
    });
    
    return hasPartial ? 'partial' : 'pending';
  } catch (error) {
    console.error('Error determining order status:', error);
    return 'pending';
  }
};

// 获取订单状态显示文本
export const getOrderStatusText = (status: OrderStatus): string => {
  const statusMap = {
    pending: '待处理',
    completed: '已完成',
    partial: '部分完成'
  };
  return statusMap[status] || '待处理';
};

// 计算订单统计信息
export const calculateOrderStats = (orders: Order[]) => {
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(order => getOrderStatus(order) !== 'completed').length;
  
  let totalRevenue = 0;
  let owedAmount = 0;
  
  orders.forEach(order => {
    totalRevenue += order.totalAmount;
    
    // 计算待收款金额
    const totalPaid = order.products.reduce((sum, product) => {
      return sum + (product.payments?.reduce((pSum, payment) => pSum + payment.amount, 0) || 0);
    }, 0);
    
    owedAmount += Math.max(0, order.totalAmount - totalPaid);
  });
  
  return {
    totalOrders,
    pendingOrders,
    totalRevenue,
    owedAmount
  };
};