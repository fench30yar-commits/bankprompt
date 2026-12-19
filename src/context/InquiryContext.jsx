import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import InquiryModal from '../components/InquiryModal.jsx';

const InquiryContext = createContext(null);

export function InquiryProvider({ children }) {
  const [request, setRequest] = useState(null);

  const openInquiry = useCallback((options = {}) => {
    setRequest({ type: 'contact', ...options });
  }, []);

  const closeInquiry = useCallback(() => setRequest(null), []);

  const value = useMemo(() => ({ openInquiry, closeInquiry }), [openInquiry, closeInquiry]);

  return (
    <InquiryContext.Provider value={value}>
      {children}
      <InquiryModal request={request} onClose={closeInquiry} />
    </InquiryContext.Provider>
  );
}

export function useInquiry() {
  const ctx = useContext(InquiryContext);
  if (!ctx) throw new Error('useInquiry must be used inside InquiryProvider');
  return ctx;
}
