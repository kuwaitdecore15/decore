import { ShieldAlert } from "lucide-react";

/** Shown on SUPER-only pages when a STAFF admin opens the URL directly. */
export default function AccessDenied() {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-charcoal/8 bg-white px-6 py-20 text-center shadow-card">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold-faint">
        <ShieldAlert className="h-6 w-6 text-gold-dark" />
      </span>
      <h2 className="mt-4 font-heading text-xl text-charcoal">Restricted area</h2>
      <p className="mt-2 max-w-sm text-sm text-stone2">
        This section is available to SUPER admins only. Contact the site owner
        if you need access.
      </p>
    </div>
  );
}
