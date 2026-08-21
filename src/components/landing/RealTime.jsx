export default function RealTime() {
  return (
    <section className="border-y border-zinc-200 bg-white py-16 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto max-w-3xl px-4 text-center">
        <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Messages land the moment they&apos;re sent
        </h2>
        <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
          Powered by Socket.io, Chitchat keeps every open conversation live. No
          refresh button, no waiting.
        </p>
      </div>
    </section>
  );
}
