import { Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import ScrollManager from './components/ScrollManager.jsx';
import { FavoritesProvider } from './context/FavoritesContext.jsx';
import { InquiryProvider } from './context/InquiryContext.jsx';
import Home from './pages/Home.jsx';
import Properties from './pages/Properties.jsx';
import PropertyDetail from './pages/PropertyDetail.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <FavoritesProvider>
      <InquiryProvider>
        <ScrollManager />
        <a className="skip-link" href="#main">
          رفتن به محتوای اصلی
        </a>
        <Header transparent={isHome} />
        <main id="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/properties" element={<Properties />} />
            <Route path="/properties/:slug" element={<PropertyDetail />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </InquiryProvider>
    </FavoritesProvider>
  );
}
