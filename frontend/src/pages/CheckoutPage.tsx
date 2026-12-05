import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartContext } from '../hooks/CartContext';
import { formatVND, validatePhone, validateEmail } from '../utils';
import './CheckoutPage.css';

interface FormState {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
}

interface FormErrors {
  customer_name?: string;
  customer_phone?: string;
  customer_email?: string;
  customer_address?: string;
  general?: string;
}

export default function CheckoutPage() {
  const { items, subtotal, shippingFee, total, clearCart } = useCartContext();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    customer_address: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="container checkout-page">
        <h1>Đặt hàng</h1>
        <p>Giỏ hàng trống. <a href="/">Quay lại cửa hàng.</a></p>
      </div>
    );
  }

  function validate(): FormErrors {
    const errs: FormErrors = {};
    if (!form.customer_name.trim()) errs.customer_name = 'Vui lòng nhập họ tên.';
    if (!form.customer_phone.trim()) {
      errs.customer_phone = 'Vui lòng nhập số điện thoại.';
    } else if (!validatePhone(form.customer_phone.trim())) {
      errs.customer_phone = 'Số điện thoại phải có 10 chữ số và bắt đầu bằng 0.';
    }
    if (!form.customer_email.trim()) {
      errs.customer_email = 'Vui lòng nhập email.';
    } else if (!validateEmail(form.customer_email.trim())) {
      errs.customer_email = 'Email không đúng định dạng.';
    }
    if (!form.customer_address.trim()) errs.customer_address = 'Vui lòng nhập địa chỉ.';
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const payload = {
        customer_name: form.customer_name.trim(),
        customer_phone: form.customer_phone.trim(),
        customer_email: form.customer_email.trim(),
        customer_address: form.customer_address.trim(),
        lines: items.map(i => ({ product_id: i.product.id, quantity: i.quantity })),
      };
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json();
        setErrors({ general: data.detail ?? 'Đặt hàng thất bại.' });
        setSubmitting(false);
        return;
      }
      const order = await res.json();
      clearCart();
      navigate(`/confirmation/${order.code}`);
    } catch {
      setErrors({ general: 'Có lỗi xảy ra. Vui lòng thử lại.' });
      setSubmitting(false);
    }
  }

  function field(key: keyof FormState, label: string, placeholder: string, type = 'text') {
    return (
      <div className="form-group">
        <label htmlFor={key}>{label}</label>
        <input
          id={key}
          type={type}
          className={`form-control${errors[key] ? ' error' : ''}`}
          value={form[key]}
          onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          placeholder={placeholder}
        />
        {errors[key] && <span className="error-msg">{errors[key]}</span>}
      </div>
    );
  }

  return (
    <div className="container checkout-page">
      <h1>Đặt hàng</h1>
      <div className="checkout-layout">
        <form className="card checkout-form" onSubmit={handleSubmit} noValidate>
          <h2>Thông tin giao hàng</h2>
          {field('customer_name', 'Họ và tên', 'Nguyễn Văn A')}
          {field('customer_phone', 'Số điện thoại', '0901234567', 'tel')}
          {field('customer_email', 'Email', 'ten@domain.com', 'email')}
          {field('customer_address', 'Địa chỉ', 'Số nhà, đường, quận, thành phố')}
          {errors.general && <p className="error-msg">{errors.general}</p>}
          <button className="btn btn-primary submit-btn" type="submit" disabled={submitting}>
            {submitting ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}
          </button>
        </form>

        <div className="card order-summary">
          <h2>Đơn hàng</h2>
          {items.map(item => (
            <div className="order-line" key={item.product.id}>
              <span className="order-line-name">{item.product.name} × {item.quantity}</span>
              <span className="mono">{formatVND(item.product.price * item.quantity)}</span>
            </div>
          ))}
          <div className="summary-divider" />
          <div className="summary-row">
            <span>Tạm tính</span>
            <span className="mono">{formatVND(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Vận chuyển</span>
            <span className="mono">{shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}</span>
          </div>
          <div className="summary-total">
            <span>Tổng cộng</span>
            <span className="mono">{formatVND(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
