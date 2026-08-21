import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import ChatPreview from "@/components/landing/ChatPreview";
import Features from "@/components/landing/Features";
import HowItWorks from "@/components/landing/HowItWorks";
import RealTime from "@/components/landing/RealTime";
import CallToAction from "@/components/landing/CallToAction";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <Navbar />
      <main className="overflow-x-hidden">
        <Hero />
        <ChatPreview />
        <Features />
        <HowItWorks />
        <RealTime />
        <CallToAction />
      </main>
    </div>
  );
}
