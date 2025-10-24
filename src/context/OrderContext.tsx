import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Order, Product, Payment, Shipment } from '../types';
import { generateId } from '../utils';
import { useLogContext } from './LogContext';

interface OrderContextType {
  orders: Order[];
  currentOrder: Order | null;
  setCurrentOrder: (order: Order | null) => void;
  addOrder: (order: Omit<Order, 'id'>) => void;
  updateOrder: (orderId: string, updatedOrder: Partial<Order>) => void;
  deleteOrder: (orderId: string) => void;
  addPayment: (orderId: string, productId: string, payment: Omit<Payment, 'id'>) => void;
  addShipment: (orderId: string, productId: string, shipment: Omit<Shipment, 'id'>) => void;
  loadOrderById: (orderId: string) => Order | undefined;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const useOrderContext = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrderContext must be used within OrderProvider');
  }
  return context;
};

interface OrderProviderProps {
  children: ReactNode;
}

export const OrderProvider: React.FC<OrderProviderProps> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>(() => {
    const savedOrders = localStorage.getItem('orders');
    return savedOrders ? JSON.parse(savedOrders) : [];
  });
  
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const { addLog } = useLogContext();
  
  // 保存订单到本地存储
  useEffect(() => {
    localStorage.setItem('orders', JSON.stringify(orders));
  }, [orders]);
  
  // 添加订单
  const addOrder = (orderData: Omit<Order, 'id'>) => {
    const newOrder: Order = {
      ...orderData,
      id: generateId()
    };
    setOrders(prevOrders => [...prevOrders, newOrder]);
    
    // 记录日志
    addLog(
      'create_order',
      newOrder.id,
      `创建了新订单`,
      {
        customerName: newOrder.customerName
      }
    );
  };
  
  // 更新订单
  const updateOrder = (orderId: string, updatedOrder: Partial<Order>) => {
    // 获取原始订单数据用于生成变更记录
    const originalOrder = orders.find(o => o.id === orderId);
    
    setOrders(prevOrders => 
      prevOrders.map(order => 
        order.id === orderId ? { ...order, ...updatedOrder } : order
      )
    );
    
    // 如果正在查看的订单被更新，也更新currentOrder
    if (currentOrder?.id === orderId) {
      setCurrentOrder({ ...currentOrder, ...updatedOrder });
    }
    
    // 生成变更记录
    if (originalOrder) {
      const changes = Object.entries(updatedOrder)
        .filter(([key, value]) => originalOrder[key as keyof Order] !== value)
        .map(([key, value]) => ({
          field: key,
          oldValue: originalOrder[key as keyof Order],
          newValue: value
        }));
      
      // 记录日志
      addLog(
        'update_order',
        orderId,
        `更新了订单信息`,
        {
          customerName: originalOrder.customerName
        },
        changes
      );
    }
  };
  
  // 删除订单
  const deleteOrder = (orderId: string) => {
    const orderToDelete = orders.find(o => o.id === orderId);
    setOrders(prevOrders => prevOrders.filter(order => order.id !== orderId));
    
    if (currentOrder?.id === orderId) {
      setCurrentOrder(null);
    }
    
    // 记录日志
    if (orderToDelete) {
      addLog(
        'delete_order',
        orderId,
        `删除了订单`,
        {
          customerName: orderToDelete.customerName
        }
      );
    }
  };
  
  // 添加付款记录
  const addPayment = (orderId: string, productId: string, paymentData: Omit<Payment, 'id'>) => {
    // 获取订单和产品信息用于日志
    const order = orders.find(o => o.id === orderId);
    const product = order?.products.find(p => p.id === productId);
    
    setOrders(prevOrders => 
      prevOrders.map(order => {
        if (order.id === orderId) {
          return {
            ...order,
            products: order.products.map(product => {
              if (product.id === productId) {
                const newPayment: Payment = {
                  ...paymentData,
                  id: generateId()
                };
                return {
                  ...product,
                  payments: [...(product.payments || []), newPayment]
                };
              }
              return product;
            })
          };
        }
        return order;
      })
    );
    
    // 记录日志
    addLog(
      'add_payment',
      orderId,
      `添加了付款记录`,
      {
        customerName: order?.customerName,
        productName: product?.name,
        productId: productId
      },
      [{
        field: 'payment',
        newValue: {
          amount: paymentData.amount,
          date: paymentData.date,
          notes: paymentData.notes
        }
      }]
    );
  };
  
  // 添加发货记录
  const addShipment = (orderId: string, productId: string, shipmentData: Omit<Shipment, 'id'>) => {
    // 获取订单和产品信息用于日志
    const order = orders.find(o => o.id === orderId);
    const product = order?.products.find(p => p.id === productId);
    
    setOrders(prevOrders => 
      prevOrders.map(order => {
        if (order.id === orderId) {
          return {
            ...order,
            products: order.products.map(product => {
              if (product.id === productId) {
                const newShipment: Shipment = {
                  ...shipmentData,
                  id: generateId()
                };
                return {
                  ...product,
                  shipments: [...(product.shipments || []), newShipment]
                };
              }
              return product;
            })
          };
        }
        return order;
      })
    );
    
    // 记录日志
    addLog(
      'add_shipment',
      orderId,
      `添加了发货记录`,
      {
        customerName: order?.customerName,
        productName: product?.name,
        productId: productId
      },
      [{
        field: 'shipment',
        newValue: {
          quantity: shipmentData.quantity,
          date: shipmentData.date,
          tracking: shipmentData.tracking
        }
      }]
    );
  };
  
  // 根据ID加载订单
  const loadOrderById = (orderId: string): Order | undefined => {
    return orders.find(order => order.id === orderId);
  };
  
  const value: OrderContextType = {
    orders,
    currentOrder,
    setCurrentOrder,
    addOrder,
    updateOrder,
    deleteOrder,
    addPayment,
    addShipment,
    loadOrderById
  };
  
  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
};