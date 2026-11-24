import React from 'react';
import { Heart, Phone, LifeBuoy, X, ShieldAlert } from 'lucide-react';

interface CrisisSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CrisisSupportModal: React.FC<CrisisSupportModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-red-200 relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-4">
          <LifeBuoy className="w-6 h-6" />
        </div>

        <h3 className="text-xl font-serif font-bold text-[#062A20] mb-2">
          You Are Precious, and You Are Not Alone
        </h3>

        <p className="text-sm text-[#4A423A] leading-relaxed mb-6 font-serif">
          If you are carrying unbearable pain, feeling overwhelmed, or experiencing thoughts of self-harm, please know that your life is deeply sacred and worthy of love, care, and protection. Please pause and reach out to compassionate professionals right now.
        </p>

        <div className="space-y-3 bg-[#FAF7F2] p-4 rounded-2xl border border-[#E7DFD3] text-xs text-[#292524] mb-6">
          <div className="flex items-start gap-2.5">
            <Phone className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <strong className="text-stone-900">United States & Canada: </strong>
              <span>Dial or text <strong>988</strong> (Suicide & Crisis Lifeline, 24/7, free, confidential).</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Phone className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <strong className="text-stone-900">United Kingdom: </strong>
              <span>Call <strong>111</strong> (NHS Mental Health) or <strong>116 123</strong> (Samaritans).</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Phone className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <strong className="text-stone-900">International / Worldwide: </strong>
              <span>Visit <strong>findahelpline.com</strong> or contact your nearest medical emergency room or local trusted person.</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-[#062A20] text-white text-xs font-semibold rounded-xl hover:bg-[#0a4233] transition-colors shadow-xs"
          >
            I Understand & Will Seek Help
          </button>
        </div>
      </div>
    </div>
  );
};
