// 产品接口
export interface Product {
  id: string;
  name: string;
  image?: string; // 产品图片URL
  ingredients?: string; // 产品原料
  quantity: number;
  unitPrice: number;
  payments?: Payment[];
  shipments?: Shipment[];
}

// 付款记录接口
export interface Payment {
  id: string;
  amount: number;
  date: string;
  notes?: string;
}

// 发货记录接口
export interface Shipment {
  id: string;
  quantity: number;
  date: string;
  tracking?: string;
}

// 订单接口
export interface Order {
  id: string;
  customerName: string;
  orderDate: string;
  products: Product[];
  totalAmount: number;
  notes?: string;
}

// 订单状态类型
export type OrderStatus = 'pending' | 'completed' | 'partial';

// 操作类型
export type OperationType = 'create_order' | 'update_order' | 'delete_order' | 'add_payment' | 'add_shipment';

// 操作日志接口
export interface OperationLog {
  id: string;
  timestamp: string;
  user: string;
  operation: OperationType;
  orderId: string;
  orderInfo?: {
    customerName?: string;
    productName?: string;
    productId?: string;
  };
  changes?: {
    field: string;
    oldValue?: any;
    newValue?: any;
  }[];
  description: string;
}