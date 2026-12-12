'use client';

import Link from 'next/link';
import { X } from 'lucide-react';
import { motion } from 'motion/react';

interface InteractiveConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InteractiveConnectModal = ({
  isOpen,
  onClose,
}: InteractiveConnectModalProps) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-xl overflow-hidden rounded-3xl border-4 border-[#091316] bg-[#F4F7F6] shadow-[12px_12px_0px_#091316]"
      >
        <div className="flex items-center justify-between border-b-2 border-[#091316] bg-[#061114] px-6 py-4 text-[#00D084]">
          <h2 id="modal-title" className="font-mono text-sm font-black uppercase tracking-wider">
            Connect a repository
          </h2>
          <button
            aria-label="Close dialog"
            className="rounded-full p-1.5 text-neutral-300 transition-colors hover:bg-neutral-800 hover:text-white"
            onClick={onClose}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-5 p-6 sm:p-8">
          <div>
            <h3 className="text-2xl font-black uppercase tracking-tight text-[#091316]">
              Scan a real GitHub repository
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-neutral-700">
              Sign in, connect your GitHub App installation, and choose a repository
              the installation is allowed to access. The scanner records findings,
              not source code.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              className="rounded-full border-2 border-[#091316] bg-[#00D084] px-5 py-3 text-sm font-black uppercase"
              href="/sign-in"
              onClick={onClose}
            >
              Sign in to connect
            </Link>
            <Link
              className="rounded-full border-2 border-[#091316] bg-white px-5 py-3 text-sm font-black uppercase"
              href="/sign-up"
              onClick={onClose}
            >
              Create account
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default InteractiveConnectModal;
