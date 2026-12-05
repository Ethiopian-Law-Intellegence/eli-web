"use client";

import React, { useState } from "react";

interface BetaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BetaModal: React.FC<BetaModalProps> = ({ isOpen, onClose }) => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    firm: "",
    role: "Advocate",
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-foreground/40 backdrop-blur-xs">
      <div
        className="relative w-full max-w-md max-h-[92vh] overflow-y-auto bg-background rounded-2xl border shadow-xl p-5 sm:p-8 animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3 right-3 sm:top-4 sm:right-4 text-muted-foreground hover:text-foreground p-1.5 rounded-md transition-colors text-base sm:text-sm"
        >
          ✕
        </button>

        {submitted ? (
          <div className="text-center py-6 space-y-3">
            <div className="size-12 rounded-full bg-brand/10 text-brand flex items-center justify-center mx-auto text-xl font-bold">
              ✓
            </div>
            <h3 className="font-serif text-xl font-bold text-foreground">
              Request Received
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Thank you, {formData.name}. We have saved your request for Seber AI early access. We will reach out to <span className="font-medium text-foreground">{formData.email}</span> shortly.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="mt-4 inline-flex items-center justify-center text-xs font-medium bg-primary text-primary-foreground h-9 px-6 rounded-full hover:bg-primary/90 transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <div>
            <div className="text-center">
              <span className="text-[10px] font-semibold text-brand uppercase tracking-wider bg-brand/10 px-2.5 py-0.5 rounded-full">
                Early Access
              </span>
              <h3 className="font-serif text-2xl font-bold text-foreground mt-2">
                Request Early Access
              </h3>
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                Join Ethiopian advocates, law firms, and in-house counsel testing our statutory search platform.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-3.5 text-left text-xs">
              <div>
                <label className="block font-medium text-foreground mb-1">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Bekele Tadesse"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-brand"
                />
              </div>

              <div>
                <label className="block font-medium text-foreground mb-1">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  placeholder="e.g. bekele@lawfirm.et"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-brand"
                />
              </div>

              <div>
                <label className="block font-medium text-foreground mb-1">
                  Law Firm / Organization
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Addis Legal Chambers"
                  value={formData.firm}
                  onChange={(e) => setFormData({ ...formData, firm: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-brand"
                />
              </div>

              <div>
                <label className="block font-medium text-foreground mb-1">
                  Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-brand"
                >
                  <option value="Advocate / Court Attorney">Advocate / Court Attorney</option>
                  <option value="In-House Corporate Counsel">In-House Corporate Counsel</option>
                  <option value="Legal Consultant / Advisor">Legal Consultant / Advisor</option>
                  <option value="Arbitrator / Mediator">Arbitrator / Mediator</option>
                  <option value="Legal Scholar / Student">Legal Scholar / Student</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full cursor-pointer inline-flex items-center justify-center text-sm font-semibold bg-brand text-brand-foreground hover:bg-brand/90 min-h-[44px] h-11 px-4 rounded-full shadow-sm transition-all"
                >
                  Submit Request
                </button>
              </div>

              <p className="text-[10px] text-center text-muted-foreground pt-1">
                Your information is strictly private and never shared.
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
