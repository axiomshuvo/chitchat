import LoginForm from "@/components/shared/LoginForm";
import Link from "next/link";

export const metadata = {
  title: "Sign in — Chitchat",
  description: "Sign in to Chitchat with your phone and name.",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen bg-zinc-50 dark:bg-black">
      <section className="hidden flex-1 flex-col justify-between bg-indigo-700 p-10 lg:flex">
        <Link href="/" className="flex w-fit items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-lg font-bold text-indigo-700">
            C
          </span>
          <span className="text-xl font-semibold text-white">Chitchat</span>
        </Link>

        <div>
          <h2 className="max-w-md text-3xl font-bold leading-tight text-white">
            Pick up the conversation right where you left off.
          </h2>
          <p className="mt-4 max-w-md text-indigo-100">
            Log in with your phone and name, then chat with people in real time.
          </p>
        </div>

        <p className="text-sm text-indigo-200">
          Real-time messaging, made simple.
        </p>
      </section>

      <section className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <span aria-hidden="true">←</span> Back to home
          </Link>

          <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                Welcome back
              </h1>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Enter your phone and name to continue.
              </p>
            </div>
            <LoginForm />
          </div>
        </div>
      </section>
    </main>
  );
}
