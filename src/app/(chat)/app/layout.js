import AuthGuard from "@/components/shared/AuthGuard";

export default function ChatLayout({ children }) {
  return <AuthGuard>{children}</AuthGuard>;
}
