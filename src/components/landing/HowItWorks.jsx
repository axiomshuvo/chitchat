const steps = [
  {
    number: "1",
    title: "Log in",
    description: "Enter your phone and name. A new number registers automatically.",
  },
  {
    number: "2",
    title: "Find people",
    description: "Search by name or phone number to start a conversation.",
  },
  {
    number: "3",
    title: "Chat",
    description: "Send messages in direct or group chats with clear history.",
  },
  {
    number: "4",
    title: "Stay in sync",
    description: "Incoming messages appear live without refreshing the page.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          How it works
        </h2>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <div key={step.number} className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
              {step.number}
            </div>
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
