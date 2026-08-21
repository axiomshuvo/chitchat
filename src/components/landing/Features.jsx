const features = [
  {
    title: "Phone login",
    description: "No passwords. Enter your phone and name, and you're in.",
  },
  {
    title: "Direct & group chats",
    description:
      "Start one-to-one conversations or create groups with multiple people.",
  },
  {
    title: "Instant updates",
    description:
      "New messages appear automatically through a live socket connection.",
  },
  {
    title: "Clear message history",
    description:
      "Sender, receiver, and timestamps are easy to tell apart at a glance.",
  },
  {
    title: "Smart auto-scroll",
    description:
      "Stay at the latest message, but never get yanked down while reading.",
  },
  {
    title: "Thoughtful states",
    description:
      "Loading, empty, and error states are handled throughout the app.",
  },
];

export default function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-16">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Built for smooth conversations
        </h2>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400">
          Everything you need to chat in real time, without the noise.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950"
          >
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {feature.title}
            </h3>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
