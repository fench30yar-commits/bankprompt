import { useEffect, useRef, useState } from 'react';
import { CheckIcon, CloseIcon } from './Icons.jsx';

const initialForm = { name: '', email: '', phone: '', date: '', message: '' };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Accepts Latin and Persian digits so phone numbers can be typed in either script.
const PHONE_RE = /^[+\d\u06F0-\u06F9][\d\u06F0-\u06F9\s().-]{5,}$/;

export default function InquiryModal({ request, onClose }) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const dialogRef = useRef(null);
  const firstFieldRef = useRef(null);
  const lastFocused = useRef(null);

  const isViewing = request?.type === 'viewing';
  const isOpen = Boolean(request);

  useEffect(() => {
    if (!isOpen) return undefined;
    lastFocused.current = document.activeElement;
    const property = request.property;
    setForm({
      ...initialForm,
      message: property
        ? isViewing
          ? `مایلم بازدیدی از ${property.name} (${property.location}) هماهنگ کنم.`
          : `مایلم درباره ${property.name} (${property.location}) اطلاعات بیشتری دریافت کنم.`
        : '',
    });
    setErrors({});
    setSubmitted(false);
    document.body.classList.add('modal-open');
    const focusTimer = window.setTimeout(() => firstFieldRef.current?.focus(), 60);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href]',
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('modal-open');
      if (lastFocused.current && typeof lastFocused.current.focus === 'function') {
        lastFocused.current.focus();
      }
    };
  }, [isOpen, isViewing, onClose, request]);

  if (!isOpen) return null;

  const title = isViewing
    ? 'رزرو بازدید'
    : request.property
      ? 'تماس با مشاور شما'
      : request.agent
        ? `تماس با ${request.agent.name}`
        : 'با ما در تماس باشید';
  const intro = request.property
    ? `${request.property.name} — ${request.property.location}`
    : request.agent
      ? `${request.agent.role} · ${request.agent.phone}`
      : 'به ما بگویید به دنبال چه هستید تا مشاور ما ظرف یک روز کاری پاسخ دهد.';

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'لطفاً نام خود را وارد کنید.';
    if (!form.email.trim()) next.email = 'لطفاً ایمیل خود را وارد کنید.';
    else if (!EMAIL_RE.test(form.email.trim())) next.email = 'لطفاً یک نشانی ایمیل معتبر وارد کنید.';
    if (form.phone.trim() && !PHONE_RE.test(form.phone.trim())) next.phone = 'لطفاً یک شماره تماس معتبر وارد کنید.';
    if (isViewing && !form.date) next.date = 'لطفاً تاریخ و ساعت موردنظر را انتخاب کنید.';
    return next;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) {
      const firstKey = Object.keys(next)[0];
      dialogRef.current?.querySelector(`[name="${firstKey}"]`)?.focus();
      return;
    }
    setSubmitted(true);
  };

  const handleBackdrop = (event) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <div className="modal" onMouseDown={handleBackdrop} role="presentation">
      <div className="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="inquiry-title" ref={dialogRef}>
        <button type="button" className="modal__close" onClick={onClose} aria-label="بستن پنجره">
          <CloseIcon />
        </button>

        {submitted ? (
          <div className="modal__success" role="status">
            <span className="modal__success-icon">
              <CheckIcon width={26} height={26} />
            </span>
            <h2 id="inquiry-title">سپاسگزاریم، {form.name.split(' ')[0]}.</h2>
            <p>
              درخواست شما دریافت شد. مشاور املاک آریا به‌زودی از طریق <strong>{form.email}</strong> با شما تماس می‌گیرد.
            </p>
            <button type="button" className="btn btn--primary" onClick={onClose}>
              بستن
            </button>
          </div>
        ) : (
          <>
            <p className="eyebrow eyebrow--gold">{isViewing ? 'بازدید خصوصی' : 'درخواست مشاوره'}</p>
            <h2 id="inquiry-title" className="modal__title">
              {title}
            </h2>
            <p className="modal__intro">{intro}</p>
            <form className="form" onSubmit={handleSubmit} noValidate>
              <div className="form__row">
                <div className="field">
                  <label htmlFor="inq-name">نام و نام خانوادگی</label>
                  <input
                    id="inq-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    ref={firstFieldRef}
                    value={form.name}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'err-name' : undefined}
                    placeholder="مثلاً سارا احمدی"
                  />
                  {errors.name && (
                    <span className="field__error" id="err-name">
                      {errors.name}
                    </span>
                  )}
                </div>
                <div className="field">
                  <label htmlFor="inq-email">ایمیل</label>
                  <input
                    id="inq-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'err-email' : undefined}
                    placeholder="name@example.com"
                  />
                  {errors.email && (
                    <span className="field__error" id="err-email">
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>
              <div className="form__row">
                <div className="field">
                  <label htmlFor="inq-phone">شماره تماس (اختیاری)</label>
                  <input
                    id="inq-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'err-phone' : undefined}
                    placeholder="۰۹۱۲ ۰۰۰ ۰۰۰۰"
                  />
                  {errors.phone && (
                    <span className="field__error" id="err-phone">
                      {errors.phone}
                    </span>
                  )}
                </div>
                {isViewing && (
                  <div className="field">
                    <label htmlFor="inq-date">تاریخ و ساعت موردنظر</label>
                    <input
                      id="inq-date"
                      name="date"
                      type="datetime-local"
                      value={form.date}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.date)}
                      aria-describedby={errors.date ? 'err-date' : undefined}
                    />
                    {errors.date && (
                      <span className="field__error" id="err-date">
                        {errors.date}
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="field">
                <label htmlFor="inq-message">پیام</label>
                <textarea id="inq-message" name="message" rows="4" value={form.message} onChange={handleChange} placeholder="چطور می‌توانیم کمک کنیم؟" />
              </div>
              <button type="submit" className="btn btn--primary btn--full">
                {isViewing ? 'درخواست بازدید' : 'ارسال درخواست'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
