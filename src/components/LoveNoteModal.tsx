import { useEffect, useState } from 'react';
import { Check, Copy, Link2, X } from 'lucide-react';

interface LoveNoteModalProps {
  open: boolean;
  onClose: () => void;
  toName: string;
  fromName: string;
  message: string;
  onPersonalize: (next: { toName: string; fromName: string; message: string }) => void;
}

export function LoveNoteModal({
  open,
  onClose,
  toName,
  fromName,
  message,
  onPersonalize,
}: LoveNoteModalProps) {
  const [editing, setEditing] = useState(false);
  const [draftTo, setDraftTo] = useState(toName);
  const [draftFrom, setDraftFrom] = useState(fromName);
  const [draftMsg, setDraftMsg] = useState(message);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setDraftTo(toName);
    setDraftFrom(fromName);
    setDraftMsg(message);
  }, [toName, fromName, message, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const buildShareUrl = (t: string, f: string, m: string) => {
    const url = new URL(window.location.href);
    url.search = '';
    if (t.trim()) url.searchParams.set('to', t.trim());
    if (f.trim()) url.searchParams.set('from', f.trim());
    if (m.trim() && m.trim() !== "You're my favorite person to be in love with, every single day.") {
      url.searchParams.set('msg', m.trim());
    }
    return url.toString();
  };

  const handleCopyLink = () => {
    const shareUrl = buildShareUrl(draftTo, draftFrom, draftMsg);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => fallbackCopy(shareUrl));
    } else {
      fallbackCopy(shareUrl);
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  const fallbackCopy = (text: string) => {
    const el = document.createElement('textarea');
    el.value = text;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    el.remove();
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onPersonalize({
      toName: draftTo.trim(),
      fromName: draftFrom.trim(),
      message: draftMsg.trim() || "You're my favorite person to be in love with, every single day.",
    });
    const nextUrl = buildShareUrl(draftTo, draftFrom, draftMsg);
    window.history.replaceState({}, '', nextUrl);
    setEditing(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Romantic bouquet greeting card"
      className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-[#090509]/80"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-[#FAF4EE] text-[#3B262E] border border-[#E5D5CA] shadow-2xl p-7 sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close note"
          className="absolute top-4 right-4 p-2 rounded-full text-[#7D5B66] hover:text-[#3B262E] hover:bg-[#3B262E]/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {!editing ? (
          <div className="space-y-6 text-center">
            <div className="border-b border-[#E5D5CA] pb-4">
              <p className="font-serif italic text-2xl sm:text-3xl text-[#4A2734]">
                {toName ? `For ${toName},` : 'For You,'}
              </p>
            </div>

            <p className="font-serif text-lg sm:text-xl leading-relaxed text-[#4F323C] whitespace-pre-line">
              {message}
            </p>

            {fromName && (
              <p className="font-serif italic text-lg text-[#7A5160] pt-1">
                — {fromName}
              </p>
            )}

            <div className="pt-4 border-t border-[#E5D5CA] flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#4A2734] text-[#FAF4EE] hover:bg-[#5E3343] transition-colors"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Link Copied' : 'Copy Share Link'}</span>
              </button>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-[#5E3B47] border border-[#D9C5BA] hover:bg-[#3B262E]/5 transition-colors"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Personalize</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#4A2734] text-center">
              Personalize This Card
            </h2>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#6B4B56]">To</span>
              <input
                type="text"
                value={draftTo}
                onChange={(e) => setDraftTo(e.target.value)}
                placeholder="e.g. Sayang"
                maxLength={32}
                className="w-full px-3 py-2 rounded-lg border border-[#D9C5BA] bg-white text-sm text-[#3B262E] focus:outline-none focus:border-[#8C4A63]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#6B4B56]">Message</span>
              <textarea
                rows={3}
                value={draftMsg}
                onChange={(e) => setDraftMsg(e.target.value)}
                maxLength={220}
                className="w-full px-3 py-2 rounded-lg border border-[#D9C5BA] bg-white text-sm text-[#3B262E] focus:outline-none focus:border-[#8C4A63] resize-none"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#6B4B56]">From</span>
              <input
                type="text"
                value={draftFrom}
                onChange={(e) => setDraftFrom(e.target.value)}
                placeholder="Your name"
                maxLength={32}
                className="w-full px-3 py-2 rounded-lg border border-[#D9C5BA] bg-white text-sm text-[#3B262E] focus:outline-none focus:border-[#8C4A63]"
              />
            </label>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-3.5 py-2 rounded-lg text-xs font-medium text-[#6B4B56] hover:bg-[#3B262E]/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#4A2734] text-[#FAF4EE] hover:bg-[#5E3343]"
              >
                Apply & Update Card
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
