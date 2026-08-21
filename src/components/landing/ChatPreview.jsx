export default function ChatPreview() {
  return (
    <section className="mx-auto max-w-3xl px-4 pb-20">
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <div className="h-8 w-8 rounded-full bg-zinc-200 dark:bg-zinc-800" />
          <div>
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Ada Lovelace
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">online</p>
          </div>
        </div>

        <div className="space-y-3 p-4">
          <div className="flex justify-start">
            <div className="max-w-[70%] rounded-2xl bg-zinc-100 px-3 py-2 text-sm text-zinc-900 dark:bg-zinc-900 dark:text-zinc-50">
              Hey, are we still on for the demo?
            </div>
          </div>
          <div className="flex justify-end">
            <div className="max-w-[70%] rounded-2xl bg-zinc-900 px-3 py-2 text-sm text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900">
              Absolutely. Sending the link now.
            </div>
          </div>
          <div className="flex justify-start">
            <div className="max-w-[70%] rounded-2xl bg-zinc-100 px-3 py-2 text-sm text-zinc-900 dark:bg-zinc-900 dark:text-zinc-50">
              Perfect — it just arrived in real time.
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
          <div className="flex items-center gap-2 rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-400 dark:border-zinc-700 dark:text-zinc-500">
            Type a message...
          </div>
        </div>
      </div>
    </section>
  );
}
