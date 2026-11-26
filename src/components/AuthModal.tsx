import React from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AuthModal() {
  const { authModalOpen, closeAuthModal, signInWithGoogle, authError } = useAuth();

  if (!authModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="w-full max-w-md bg-[#111114] border border-zinc-800 rounded-2xl p-6 space-y-5 relative"
      >
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close sign in dialog"
          className="absolute top-4 right-4 w-9 h-9 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-2">
          <div className="font-display text-2xl font-extrabold tracking-tighter text-white">
            GIG GRID
          </div>
          <h2 id="auth-modal-title" className="font-display text-xl font-bold text-white">
            Join the crowd before you go
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Sign in with Google to save events, post attendee reviews, upload stage-view photos, and join solo concert meetups across India.
          </p>
        </div>

        {authError && (
          <div className="p-3 bg-red-950/50 border border-red-800/60 rounded-lg text-xs text-red-200">
            {authError}
          </div>
        )}

        <button
          type="button"
          onClick={signInWithGoogle}
          className="w-full py-3 px-4 bg-[#C6FF00] text-black font-semibold text-sm rounded-xl hover:bg-[#d8ff4d] transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <span>Continue with Google</span>
        </button>

        <div className="flex items-start gap-2.5 pt-2 border-t border-zinc-800/80 text-xs text-zinc-500">
          <ShieldCheck className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
          <span>
            Your email stays private and is never shown on public reviews or Who&apos;s Going lists.
          </span>
        </div>
      </div>
    </div>
  );
}
