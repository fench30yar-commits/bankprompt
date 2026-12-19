import { Link } from 'react-router-dom';

export default function Logo({ light = false, onClick }) {
  return (
    <Link to="/" className={`logo ${light ? 'logo--light' : ''}`} aria-label="املاک آریا — صفحه اصلی" onClick={onClick}>
      <svg className="logo__mark" viewBox="0 0 44 44" aria-hidden="true" focusable="false">
        <path d="M6 38V22l9-7 9 7v16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M24 38V27l7-5 7 5v11" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M6 38h36M12 38V25.5M18 38V25.5M30 38v-7M34 38v-7" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
      <span className="logo__text">
        <span className="logo__name">املاک آریا</span>
        <span className="logo__sub">ARIA PROPERTIES</span>
      </span>
    </Link>
  );
}
