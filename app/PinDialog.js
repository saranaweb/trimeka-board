'use client';
import { useEffect, useRef, useState } from 'react';

export default function PinDialog({ notice, onClose, onSuccess }) {
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef(null);

  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);

  const submit = async (e) => {
    e.preventDefault();
    if (!pin || busy) return;
    setBusy(true);
    setErr('');
    try {
      const r = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok) return onSuccess();
      setErr(d.error || 'PIN salah.');
      setPin('');
    } catch {
      setErr('Tidak dapat terhubung ke server.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="dialog" role="dialog" aria-modal="true" aria-labelledby="pin-title" onSubmit={submit}>
        <h2 id="pin-title">Sesi admin</h2>
        {notice && <p className="err">{notice}</p>}
        <label htmlFor="pin">PIN</label>
        <input id="pin" ref={input} type="password" autoComplete="off" value={pin} onChange={(e) => setPin(e.target.value)} />
        {err && <p className="err" role="alert">{err}</p>}
        <div className="row">
          <button type="button" className="btn btn-outline" onClick={onClose}>Batal</button>
          <button type="submit" className="btn btn-clay" disabled={busy || !pin}>{busy ? 'Memeriksa…' : 'Masuk'}</button>
        </div>
      </form>
    </div>
  );
}
