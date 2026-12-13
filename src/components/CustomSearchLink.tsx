import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { trackLeadEvent } from "../lib/analytics";
import { getLeadContext } from "../lib/leadAttribution";
import type { CustomSearchCta } from "../lib/customSearch.mjs";

export function CustomSearchLink({
  cta, children = "Quiero que me busquéis un coche",
}: {
  cta: CustomSearchCta;
  children?: ReactNode;
}) {
  const { pathname, search } = useLocation();

  return (
    <Link
      to={`/?cta=${cta}#import`}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gold-400 px-5 py-3 text-center text-sm font-bold text-black transition-colors hover:bg-white"
      onClick={() => trackLeadEvent("lead_followup_click", {
        leadType: "busqueda-personalizada",
        channel: "form",
        cta,
        pagePath: pathname,
        context: getLeadContext(pathname, search, document.title),
      })}
    >
      {children} <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}
