'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, ShieldCheck } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [ownerExists, setOwnerExists] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/admin/status', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated) {
          router.replace('/admin');
          return;
        }
        setOwnerExists(Boolean(d.ownerExists));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const endpoint = ownerExists ? '/api/admin/login' : '/api/admin/setup';
    const payload = ownerExists ? { email, password } : { email, name, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 403) setOwnerExists(true);
        setError(data.error || 'Authentication failed.');
      } else {
        router.push('/admin');
      }
    } catch {
      setError('Network error.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        Verifying owner session...
      </div>
    );
  }

  return (
    <div className="bg-emerald-texture" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 20px' }}>
      <div style={{
        width: '100%',
        maxWidth: 440,
        background: '#faf7f0',
        border: '2px solid #d4af37',
        borderRadius: 6,
        padding: 34,
        boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <img
            src="/images/aurelia-logo.png"
            alt="Aurelia Luxury"
            style={{ width: 70, height: 70, borderRadius: '50%', border: '2px solid #d4af37', margin: '0 auto 12px' }}
          />
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#042419', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
            <Lock size={14} color="#b68f22" /> Private Owner Portal
          </div>
          <h1 className="font-serif" style={{ fontSize: '2rem', color: '#042419', marginTop: 4 }}>
            {ownerExists ? 'Owner Sign In' : 'Secure Owner Account Setup'}
          </h1>
          <p style={{ fontSize: '0.84rem', color: '#5b6560', marginTop: 4 }}>
            {ownerExists
              ? 'Restricted to authenticated Aurelia Luxury owner.'
              : 'Create your private owner account. This setup locks permanently after creation.'}
          </p>
        </div>

        {error && (
          <div style={{ background: '#fdecec', color: '#9a3b3b', padding: '10px 14px', borderRadius: 3, marginBottom: 14, fontSize: '0.84rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
          {!ownerExists && (
            <div>
              <label style={labelStyle}>Owner Name</label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aurelia Founder"
                style={inputStyle}
              />
            </div>
          )}

          <div>
            <label style={labelStyle}>Owner Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@aurelialuxury.com"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Password {ownerExists ? '' : '(min. 8 characters)'}</label>
            <input
              required
              type="password"
              minLength={ownerExists ? 1 : 8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              style={inputStyle}
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-gold" style={{ width: '100%', marginTop: 6 }}>
            <ShieldCheck size={17} /> {submitting ? 'Authenticating...' : ownerExists ? 'Sign In to Dashboard' : 'Create Owner Account'}
          </button>
        </form>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.78rem',
  fontWeight: 700,
  color: '#042419',
  marginBottom: 5,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '11px 14px',
  border: '1px solid rgba(212,175,55,0.5)',
  borderRadius: 3,
  fontSize: '0.92rem',
  background: '#fff',
};
