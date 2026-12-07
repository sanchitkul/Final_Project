import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-semibold">
      <span className="grid h-7 w-7 place-items-center rounded-md bg-accent text-white">
        <Sparkles size={14} />
      </span>
      Tempus
    </Link>
  );
}
