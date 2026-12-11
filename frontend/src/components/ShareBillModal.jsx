import { useState } from 'react';
import { MessageCircle, MessageSquare, Copy, X } from 'lucide-react';
import { toast } from 'sonner';
import { formatIndianMobile, buildWhatsAppUrl, buildSmsUrl } from '../utils/shareBill';

const ShareBillModal = ({ mobile, initialMessage, onClose, lang = 'hi' }) => {
  const [message, setMessage] = useState(initialMessage);
  const formattedMobile = formatIndianMobile(mobile);

  const handleWhatsApp = () => {
    const url = buildWhatsAppUrl(mobile, message);
    if (!url) {
      toast.error(lang === 'hi' ? 'अमान्य मोबाइल नंबर' : 'Invalid farmer mobile number');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleSms = () => {
    const url = buildSmsUrl(mobile, message);
    if (!url) {
      toast.error(lang === 'hi' ? 'अमान्य मोबाइल नंबर' : 'Invalid farmer mobile number');
      return;
    }
    window.location.href = url;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      toast.success(lang === 'hi' ? 'संदेश कॉपी हो गया' : 'Message copied');
    } catch {
      toast.error('Copy failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {lang === 'hi' ? 'बिल भेजें (प्रीव्यू)' : 'Share Bill (Preview)'}
            </h3>
            <p className="text-xs text-slate-500">
              {lang === 'hi' ? 'प्राप्तकर्ता:' : 'Recipient:'}{' '}
              <span className="font-semibold text-slate-800">{formattedMobile || 'Invalid Number'}</span>
            </p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-500 hover:text-slate-800" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <textarea
          rows={9}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-xl border border-slate-300 p-3 text-xs sm:text-sm font-mono text-slate-800 focus:border-emerald-600 focus:outline-none"
        />

        <p className="text-[11px] text-slate-500">
          {lang === 'hi'
            ? 'नोट: यह केवल WhatsApp/SMS ऐप खोलेगा; संदेश भेजने की पुष्टि आपको ऐप में करनी होगी।'
            : 'Note: This opens your WhatsApp/SMS app with the prefilled message; delivery is not automatic.'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={handleWhatsApp}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp पर भेजें
          </button>
          <button
            type="button"
            onClick={handleSms}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <MessageSquare className="h-4 w-4" /> SMS भेजें
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Copy className="h-4 w-4" /> Copy
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareBillModal;
