import Link from "next/link";

export default function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:py-28">
      <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl md:text-6xl dark:text-zinc-50">
        Real-time chat, made simple.
      </h1>
      <p className="mx-auto mt-6 max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
        Log in with your phone, find people, and start conversations that update
        instantly — no refresh required.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          href="/app"
          className="w-full rounded-lg bg-indigo-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-indigo-500 sm:w-auto"
        >
          Start chatting
        </Link>
        <Link
          href="#features"
          className="w-full rounded-lg border border-zinc-300 px-6 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100 sm:w-auto dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          See features
        </Link>
      </div>
    </section>
  );
}
