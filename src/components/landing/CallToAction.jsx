import Link from "next/link";

export default function CallToAction() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-20 text-center">
      <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        Ready to start the conversation?
      </h2>
      <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
        Jump in with just a phone number and a name.
      </p>
      <Link
        href="/app"
        className="mt-8 inline-block rounded-lg bg-indigo-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
      >
        Get started
      </Link>
    </section>
  );
}
