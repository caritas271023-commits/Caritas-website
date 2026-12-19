import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { COMPANY_INFO } from '../data/siteData';

export function WhatsAppFloat() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const url = `https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodeURIComponent(
    'Hello Caritas Safety Products Team, I would like to request a quote for latex surgical / examination gloves.'
  )}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className={`fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-3.5 py-2.5 text-xs font-semibold text-white shadow-lg transition-all duration-500 hover:scale-105 hover:bg-[#1ebe5d] ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <MessageCircle className="h-5 w-5 fill-current" />
      <span className="hidden sm:inline">WhatsApp Us</span>
    </a>
  );
}
