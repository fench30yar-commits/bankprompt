import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '../components/Icons.jsx';

export default function NotFound() {
  return (
    <section className="not-found">
      <div className="container not-found__inner">
        <p className="eyebrow eyebrow--gold">۴۰۴</p>
        <h1 className="section-title">این نشانی وجود ندارد</h1>
        <p className="lead">صفحه‌ای که به دنبال آن هستید ممکن است جابه‌جا شده باشد. مجموعه فعلی ما را ببینید.</p>
        <Link to="/properties" className="btn btn--primary">
          مشاهده املاک
          <ArrowRightIcon width={17} height={17} />
        </Link>
      </div>
    </section>
  );
}
