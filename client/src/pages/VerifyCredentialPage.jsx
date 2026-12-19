import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, AlertTriangle, Code2, Award, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import apiClient from '../api/client';

export default function VerifyCredentialPage() {
  const { credentialId } = useParams();
  const id = credentialId || 'demo-pass-2026';
  const [cred, setCred] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiClient
      .get(`/credentials/${id}`)
      .then((res) => setCred(res.data || res))
      .catch(() => setCred(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success('Verification URL copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-plaster text-ink-black p-6 flex flex-col items-center justify-center">
      <div className="max-w-2xl w-full bg-signal-white border border-bone rounded-card-lg shadow-subtle-2 p-8">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-6 pb-4 border-b border-bone">
          <Link to="/" className="flex items-center gap-2 no-underline text-onyx font-display font-extrabold text-lg">
            <span className="w-8 h-8 rounded-[9px] bg-brand-violet text-signal-white flex items-center justify-center">
              <Code2 size={17} />
            </span>
            <span>CodeMeet AI · Verified Passport</span>
          </Link>
          <button type="button" onClick={handleCopy} className="btn-secondary text-xs py-1.5 px-3">
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Share Link'}
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center font-mono text-sm text-slate-text">Verifying cryptographic signature...</div>
        ) : !cred ? (
          <div className="py-10 text-center">
            <AlertTriangle size={36} className="text-amber-500 mx-auto mb-3" />
            <h1 className="font-display text-2xl font-bold text-onyx mb-2">Credential Not Found</h1>
            <p className="text-sm text-slate-text mb-4">No signed coding passport exists for ID <code>{id}</code>.</p>
            <Link to="/verify/demo-pass-2026" className="btn-primary">View Demo Passport</Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className={`p-4 rounded-xl border flex items-center justify-between flex-wrap gap-3 ${cred.verified ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
              <div className="flex items-center gap-3">
                {cred.verified ? <ShieldCheck size={24} className="text-emerald-700" /> : <AlertTriangle size={24} className="text-red-700" />}
                <div>
                  <div className="font-display font-bold text-onyx">
                    {cred.verified ? 'HMAC-SHA256 Signature Authentic' : 'Signature Verification Failed (Tampered)'}
                  </div>
                  <div className="text-xs font-mono text-slate-text">ID: {cred.credentialId}</div>
                </div>
              </div>
              <span className={`status-pill ${cred.organicVerified ? 'status-pill-done' : 'status-pill-progress'}`}>
                {cred.organicVerified ? 'Organically Authored Process' : `Review Risk: ${cred.riskLevel}`}
              </span>
            </div>

            <div className="cu-card-mist p-6 space-y-4">
              <div className="flex items-center gap-2 text-brand-violet font-mono text-xs font-bold uppercase">
                <Award size={15} /> Verified Engineering Proof
              </div>
              <h1 className="font-display text-3xl font-extrabold text-onyx m-0">{cred.candidateName}</h1>
              <p className="text-sm text-slate-text m-0">{cred.title}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="bg-white border border-bone rounded-lg p-3">
                  <div className="text-[11px] font-bold uppercase text-slate-text">Consensus Score</div>
                  <div className="text-2xl font-extrabold text-onyx">{cred.score}/100</div>
                </div>
                <div className="bg-white border border-bone rounded-lg p-3">
                  <div className="text-[11px] font-bold uppercase text-slate-text">Complexity</div>
                  <div className="text-sm font-bold font-mono text-onyx mt-1">{cred.complexity}</div>
                </div>
                <div className="bg-white border border-bone rounded-lg p-3">
                  <div className="text-[11px] font-bold uppercase text-slate-text">Issued On</div>
                  <div className="text-sm font-bold font-mono text-onyx mt-1">
                    {new Date(cred.issuedAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between flex-wrap gap-3 text-xs text-slate-text border-t border-bone">
              <span>Powered by CodeMeet AI — Behavioral Telemetry + K=3 Consensus</span>
              <Link to="/signup" className="font-semibold text-brand-violet no-underline">
                Hire verified engineers →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
