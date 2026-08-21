import LoginForm from "@/components/shared/LoginForm";

export const metadata = {
  title: "Sign in — Chitchat",
  description: "Sign in to Chitchat with your phone and name.",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-full flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Welcome to Chitchat
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Enter your phone and name to continue.
          </p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
