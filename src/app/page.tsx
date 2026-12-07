import Link from "next/link";
import { ArrowRight, Calendar, Sparkles, Zap } from "lucide-react";
import { getSession } from "@/lib/auth";
import { Logo } from "@/components/Logo";

export default async function Landing() {
  const session = await getSession();

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-fuchsia-500/10 blur-3xl" />
      </div>

      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Logo />
        <nav className="flex items-center gap-4 text-sm">
          {session ? (
            <Link href="/app" className="rounded-full bg-accent px-4 py-2 font-medium text-white hover:opacity-90">
              Open app
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-muted hover:text-fg">
                Sign in
              </Link>
              <Link href="/register" className="rounded-full bg-accent px-4 py-2 font-medium text-white hover:opacity-90">
                Get started
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="mx-auto max-w-4xl px-6 pb-20 pt-16 text-center sm:pt-24">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border/60 bg-surface/50 px-3 py-1 text-xs text-muted">
          <Sparkles size={12} className="text-accent" />
          Powered by Claude
        </div>
        <h1 className="text-balance text-5xl font-semibold leading-tight sm:text-7xl">
          Write tasks <span className="gradient-text">the way you talk</span>.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-balance text-lg text-muted">
          Type <span className="italic text-fg/90">email Sarah about the review next Tuesday 3pm</span> and
          Tempus turns it into a task with a title, due date, priority and tags.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={session ? "/app" : "/register"}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-white hover:opacity-90"
          >
            {session ? "Open your queue" : "Start free"}
            <ArrowRight size={16} />
          </Link>
          <a
            href="https://github.com/sanchitkul/Final_Project"
            className="rounded-full border border-border px-6 py-3 font-medium text-fg/80 hover:border-fg/40"
          >
            View on GitHub
          </a>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-6 pb-24 sm:grid-cols-3">
        <Feature icon={<Sparkles size={18} />} title="Natural-language entry" body="Claude parses free text into a title, priority, tags and due date." />
        <Feature icon={<Zap size={18} />} title="Focus coach" body="One click reprioritizes your queue, with a reason for every task." />
        <Feature icon={<Calendar size={18} />} title="Fast and minimal" body="Dark by default, keyboard friendly, nothing in your way." />
      </section>

      <footer className="pb-10 text-center text-xs text-muted">
        Tempus · reborn from a 2017 PHP MVC final project
      </footer>
    </main>
  );
}

function Feature({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent/15 text-accent">{icon}</div>
      <h3 className="font-medium">{title}</h3>
      <p className="mt-1 text-sm text-muted">{body}</p>
    </div>
  );
}
