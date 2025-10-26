import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrderContext } from '../context/OrderContext';
import { Order, Product } from '../types';
import { generateId } from '../utils';

const OrderEditPage: React.FC = () => {
  const { id: orderId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { loadOrderById, addOrder, updateOrder } = useOrderContext();
  
  // 表单状态
  const [customerName, setCustomerName] = useState('');
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split('T')[0]);
  const [products, setProducts] = useState<Product[]>([
    {
      id: generateId(),
      name: '',
      image: '',
      ingredients: '',
      quantity: 1,
      unitPrice: 0
    }
  ]);
  const [notes, setNotes] = useState('');
  
  // 判断是编辑模式还是创建模式
  const isEditMode = !!orderId;
  
  useEffect(() => {
    if (isEditMode && orderId) {
      const orderData = loadOrderById(orderId);
      if (orderData) {
        setCustomerName(orderData.customerName);
        setOrderDate(orderData.orderDate);
        setProducts([...orderData.products]);
        setNotes(orderData.notes || '');
      }
    }
  }, [isEditMode, orderId, loadOrderById]);
  
  // 计算订单总金额
  const calculateTotal = () => {
    return products.reduce((total, product) => {
      return total + (product.quantity * product.unitPrice);
    }, 0);
  };
  
  // 添加产品行
  const addProductRow = () => {
    setProducts([...products, {
      id: generateId(),
      name: '',
      image: '',
      ingredients: '',
      quantity: 1,
      unitPrice: 0
    }]);
  };
  
  // 处理图片上传
  const handleImageUpload = (productId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 这里使用FileReader来模拟图片上传，实际项目中应该上传到服务器
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        updateProductField(productId, 'image', imageUrl);
      };
      reader.readAsDataURL(file);
    }
  };
  
  // 删除产品行
  const removeProductRow = (productId: string) => {
    if (products.length > 1) {
      setProducts(products.filter(product => product.id !== productId));
    } else {
      alert('至少需要保留一个产品');
    }
  };
  
  // 更新产品字段
  const updateProductField = (productId: string, field: keyof Product, value: any) => {
    setProducts(products.map(product => {
      if (product.id === productId) {
        return { ...product, [field]: value };
      }
      return product;
    }));
  };
  
  // 验证表单
  const validateForm = (): boolean => {
    if (!customerName.trim()) {
      alert('请填写客户名称');
      return false;
    }
    
    if (!orderDate) {
      alert('请选择订单日期');
      return false;
    }
    
    for (const product of products) {
      if (!product.name.trim()) {
        alert('请填写所有产品名称');
        return false;
      }
      
      if (!product.quantity || product.quantity <= 0) {
        alert('请输入有效的产品数量');
        return false;
      }
      
      if (!product.unitPrice || product.unitPrice < 0) {
        alert('请输入有效的产品单价');
        return false;
      }
    }
    
    return true;
  };
  
  // 处理表单提交
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    const orderData = {
      customerName: customerName.trim(),
      orderDate,
      products,
      totalAmount: calculateTotal(),
      notes: notes.trim() || undefined
    };
    
    if (isEditMode && orderId) {
      updateOrder(orderId, orderData);
      navigate(`/order/${orderId}`);
    } else {
      addOrder(orderData);
      navigate('/');
    }
  };
  
  return (
    <div className="order-edit-page">
      <div className="edit-header">
        <button onClick={() => navigate(isEditMode && orderId ? `/order/${orderId}` : '/')} className="back-btn">
          ← 返回
        </button>
        <h2>{isEditMode ? '编辑订单' : '添加新订单'}</h2>
      </div>
      
      <form onSubmit={handleSubmit} className="order-form">
        <div className="form-section">
          <h3>基本信息</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="customer-name">客户名称 *</label>
              <input
                id="customer-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="输入客户名称"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="order-date">订单日期 *</label>
              <input
                id="order-date"
                type="date"
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                required
              />
            </div>
          </div>
        </div>
        
        <div className="form-section">
          <h3>产品列表</h3>
          <div className="products-container">
            {products.map((product, index) => (
              <div key={product.id} className="product-item">
                <div className="product-header">
                  <h4>产品 {index + 1}</h4>
                  <button 
                    type="button" 
                    className="remove-product-btn"
                    onClick={() => removeProductRow(product.id)}
                  >
                    删除
                  </button>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>产品图片</label>
                    <div className="image-upload-container">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(product.id, e)}
                        style={{ display: 'none' }}
                        id={`image-upload-${product.id}`}
                      />
                      <label htmlFor={`image-upload-${product.id}`} className="image-upload-label">
                        {product.image ? (
                          <div className="image-preview">
                            <img src={product.image} alt="产品图片" />
                            <span className="change-image-text">更换图片</span>
                          </div>
                        ) : (
                          <div className="upload-placeholder">
                            <span>+</span>
                            <span>上传图片</span>
                          </div>
                        )}
                      </label>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>产品名称 *</label>
                    <input
                      type="text"
                      value={product.name}
                      onChange={(e) => updateProductField(product.id, 'name', e.target.value)}
                      placeholder="输入产品名称"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>产品原料</label>
                    <input
                      type="text"
                      value={product.ingredients || ''}
                      onChange={(e) => updateProductField(product.id, 'ingredients', e.target.value)}
                      placeholder="输入产品原料"
                    />
                  </div>
                  <div className="form-group">
                    <label>数量 *</label>
                    <input
                      type="number"
                      value={product.quantity}
                      onChange={(e) => updateProductField(product.id, 'quantity', parseInt(e.target.value) || 1)}
                      min="1"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>单价 *</label>
                    <input
                      type="number"
                      value={product.unitPrice}
                      onChange={(e) => updateProductField(product.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>小计</label>
                    <input
                      type="text"
                      value={(product.quantity * product.unitPrice).toFixed(2)}
                      readOnly
                      className="readonly"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button type="button" className="add-product-btn" onClick={addProductRow}>
            + 添加产品
          </button>
        </div>
        
        <div className="form-section">
          <div className="form-row total-row">
            <div className="form-group total-amount-group">
              <label>订单总金额</label>
              <input
                type="text"
                value={calculateTotal().toFixed(2)}
                readOnly
                className="readonly total-amount"
              />
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="order-notes">备注</label>
            <textarea
              id="order-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="添加订单备注（可选）"
              rows={3}
            />
          </div>
        </div>
        
        <div className="form-actions">
          <button type="submit" className="btn-primary">
            {isEditMode ? '更新订单' : '添加订单'}
          </button>
          <button 
            type="button" 
            className="cancel-btn"
            onClick={() => navigate(isEditMode && orderId ? `/order/${orderId}` : '/')}
          >
            取消
          </button>
        </div>
      </form>
    </div>
  );
};

export default OrderEditPage;