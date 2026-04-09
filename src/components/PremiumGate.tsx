"use client";

export function PremiumGate() {
  return (
    <div className="my-6 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-6 text-center">
      <h3 className="mb-2 text-lg font-semibold text-yellow-400">
        Unlock Premium Access
      </h3>
      <p className="mb-4 text-sm text-gray-400">
        See exact coordinates, photos, and reporter details for $2.99/mo
      </p>
      <a
        href="/api/billing/checkout"
        className="inline-block rounded-lg bg-yellow-500 px-6 py-2 font-medium text-black transition hover:bg-yellow-400"
      >
        Upgrade Now
      </a>
      <p className="mt-2 text-xs text-gray-500">
        or continue with free access
      </p>
    </div>
  );
}
