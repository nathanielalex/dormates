"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { TypewriterText } from "./TypewriterText";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function HeroSection() {
  const [value, setValue] = useState("");
  const router = useRouter();

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && value.trim() !== "") {
      router.push(`/housing/search`);
    }
  };
  
  return (
    <section className="pt-35 md:pt-45 pb-0 overflow-hidden bg-gradient-to-b from-background via-background to-muted/10 relative">
      {/* Subtle background decoration for hero */}
      <div className="absolute bottom-0 left-0 w-full h-full bg-gradient-to-b from-background via-background to-muted/10"></div>
      <div className="absolute top-20 right-10 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-secondary/5 rounded-full blur-3xl"></div>
      <div className="max-w-[75%] mx-auto text-center px-4 pb-16 md:pb-20 relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-6 animate-fade-up">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          Trusted by 10,000+ students
        </div>
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight animate-fade-up animation-delay-100">
          Find Your Perfect
          <br />
          <TypewriterText
            texts={["College Home", "Roommate"]}
            className="text-primary"
            typingSpeed={100}
            deletingSpeed={60}
            pauseDuration={2500}
          />
        </h1>
        <p className="mt-6 max-w-2xl mx-auto text-xs md:text-base text-muted-foreground animate-fade-up animation-delay-200">
          Safe, affordable housing and roommate matching made simple for
          students
        </p>
        <div className="mt-3 max-w-xl mx-auto flex flex-col sm:flex-row items-center gap-2 p-2 bg-card border rounded-full shadow-sm animate-fade-up animation-delay-300">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 rounded-full -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="University or city..."
              className="pl-9 h-10 text-sm w-full border-0 rounded-full bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
          <Button
            size="sm"
            className="w-full sm:w-auto h-10 text-xs rounded-full px-8"
          >
            <Link href="/housing/search">Search</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
