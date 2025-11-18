// src/app/page.tsx
"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, MessageSquare, Search, Users } from "lucide-react";
import Link from "next/link";
import { HeroSection } from "@/components/HeroSection";
import React from "react";
// import { useAuth } from "@/context/AuthContext";
// import { useRouter } from "next/navigation";
import Navigation from "@/components/ui/nav"; // Ensure using the new nav

export default function HomePage() {
  // const auth = useAuth();
  // const router = useRouter();
  
  // Smooth scroll handler
  // const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
  //   e.preventDefault();
  //   const targetId = e.currentTarget.href.split("#")[1];
  //   const targetElement = document.getElementById(targetId);

  //   if (targetElement) {
  //     targetElement.scrollIntoView({
  //       behavior: "smooth",
  //       block: "start",
  //     });
  //   }
  // };

  // const handleDashboardClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
  //   e.preventDefault();
  //   if (auth.user?.role == "student") {
  //     router.push("/user/dashboard") 
  //   } else if (auth.user?.role == "owner") {
  //     router.push("/owner/dashboard")
  //   }
  // }

  return (
    <div className="bg-background text-foreground min-h-screen overflow-x-hidden">
      {/* Replaced header with the separate Navigation component for consistency */}
      <Navigation />

      <main>
        <HeroSection />

        {/* Features Section */}
        <section
          id="features"
          className="py-16 md:py-24 relative overflow-hidden min-h-screen flex items-center"
        >
          {/* Background Gradients */}
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          <div className="absolute top-1/4 left-0 md:left-1/4 w-64 md:w-96 h-64 md:h-96 bg-primary/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-0 md:right-1/4 w-64 md:w-96 h-64 md:h-96 bg-secondary/5 rounded-full blur-3xl"></div>

          {/* Responsive Container */}
          <div className="container mx-auto px-4 sm:px-6 relative z-10">
            <div className="text-center mb-12 md:mb-16">
              <div className="inline-block mb-4">
                <span className="text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                  Features
                </span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold animate-fade-in bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
                Everything You Need
              </h2>
              <p className="mt-3 text-sm md:text-base text-muted-foreground animate-fade-in animation-delay-100 max-w-2xl mx-auto">
                Simple, safe, and social housing search designed for students
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: Search,
                  title: "Advanced Search",
                  desc: "Filter by price, amenities, and campus proximity"
                },
                {
                  icon: Users,
                  title: "Roommate Matching",
                  desc: "Find compatible roommates based on lifestyle"
                },
                {
                  icon: MessageSquare,
                  title: "Secure Messaging",
                  desc: "Chat safely with roommates and landlords"
                },
                {
                  icon: MapPin,
                  title: "Map View",
                  desc: "Visualize distance from campus interactively"
                }
              ].map((feature, i) => (
                <Card 
                  key={i} 
                  className={`group text-center hover:shadow-xl hover:scale-105 hover:-translate-y-2 transition-all duration-500 border border-border/50 bg-card/50 backdrop-blur-sm animate-fade-in animation-delay-${(i+1)*100} relative overflow-hidden`}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <CardHeader className="pb-4 relative z-10">
                    <div className="mx-auto bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl p-4 w-fit group-hover:scale-110 transition-transform duration-500">
                      <feature.icon className="h-7 w-7 text-primary" />
                    </div>
                    <CardTitle className="mt-4 text-base font-bold">
                      {feature.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 relative z-10">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {feature.desc}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="how-it-works"
          className="py-16 md:py-24 bg-gradient-to-b from-background via-muted/20 to-muted/10 relative overflow-hidden"
        >
          {/* Background Elements */}
          <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-background to-transparent"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100vw] h-[600px] bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>

          {/* Responsive Container */}
          <div className="container mx-auto px-4 sm:px-6 relative z-10">
            <div className="flex justify-center mb-4">
              <span className="text-xs font-semibold items-center text-primary bg-primary/10 px-3 py-1 rounded-full">
                Process
              </span>
            </div>
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-4xl font-bold animate-fade-in bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                How It Works
              </h2>
              <p className="mt-1 text-base text-muted-foreground animate-fade-in animation-delay-100 max-w-md mx-auto">
                Get started in 3 simple steps
              </p>
            </div>

            <div className="relative max-w-5xl mx-auto">
              {/* Connector Line */}
              <div className="hidden md:block absolute top-7 left-10 right-10 h-0.5 bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20 animate-pulse-slow -z-10"></div>
              <div className="block md:hidden absolute left-1/2 top-8 bottom-8 w-0.5 -translate-x-1/2 bg-gradient-to-b from-primary/20 via-primary/40 to-primary/20 animate-pulse-slow -z-10"></div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
                 {[
                   { step: 1, title: "Create Profile", desc: "Share your lifestyle, preferences, and what you're looking for in a home" },
                   { step: 2, title: "Search & Filter", desc: "Browse verified listings and find compatible roommates with smart matching" },
                   { step: 3, title: "Connect & Move In", desc: "Message securely, meet virtually, and finalize your perfect living situation" }
                 ].map((item, i) => (
                   <div key={i} className="group relative flex flex-col items-center text-center animate-fade-up" style={{ animationDelay: `${(i+1)*100}ms` }}>
                      <div className="relative mb-6 bg-background p-2 rounded-full">
                        <div className="absolute inset-0 bg-primary/30 rounded-full animate-ping-slow opacity-60 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative flex items-center justify-center h-16 w-16 bg-primary text-primary-foreground rounded-full text-xl font-bold border-2 border-primary group-hover:scale-110 transition-all duration-300 shadow-lg">
                          {item.step}
                        </div>
                      </div>
                      <div className="space-y-3 bg-background/50 backdrop-blur-sm p-4 rounded-xl">
                        <h3 className="text-lg font-semibold group-hover:text-primary transition-colors duration-300">
                          {item.title}
                        </h3>
                        <p className="text-sm text-muted-foreground leading-relaxed group-hover:text-foreground/80 transition-colors duration-300">
                          {item.desc}
                        </p>
                      </div>
                   </div>
                 ))}
              </div>
            </div>

            <div className="text-center mt-16 animate-fade-up animation-delay-500">
              <Link href="/register">
                <Button className="bg-primary hover:bg-primary/90 text-white px-8 py-6 h-auto rounded-full font-semibold text-base hover:scale-105 hover:shadow-lg transition-all duration-300 group">
                  <span className="group-hover:scale-105 transition-transform duration-300">
                    Start Your Journey
                  </span>
                  <svg
                    className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5-5 5M6 12h12" />
                  </svg>
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section
          id="testimonials"
          className="py-16 md:py-24 bg-gradient-to-b from-muted/10 via-muted/15 to-background relative overflow-hidden"
        >
          <div className="container mx-auto px-4 sm:px-6 relative z-10">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold animate-fade-in">
                Student Stories
              </h2>
              <p className="mt-2 text-sm text-muted-foreground animate-fade-in animation-delay-100">
                Hear from our community
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               {[
                 { name: "Alex Doe", school: "UCLA Student", img: "https://i.pravatar.cc/150?img=1", quote: "Found an amazing apartment 10 min from campus and a roommate who became a great friend." },
                 { name: "Maria Garcia", school: "NYU Student", img: "https://i.pravatar.cc/150?img=2", quote: "The roommate matching is genius. No more guesswork finding someone compatible." },
                 { name: "Sam Taylor", school: "UT Austin Student", img: "https://i.pravatar.cc/150?img=3", quote: "Much safer than social media groups. Highly recommend for students." }
               ].map((t, i) => (
                  <Card key={i} className="hover:shadow-md transition-all duration-300 border-0 animate-fade-in" style={{ animationDelay: `${(i+1)*100}ms` }}>
                    <CardContent className="pt-6 pb-6">
                      <div className="flex items-center gap-3 mb-4">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={t.img} alt={t.name} />
                          <AvatarFallback>{t.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-semibold">{t.name}</p>
                          <p className="text-xs text-muted-foreground">{t.school}</p>
                        </div>
                      </div>
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        &quot;{t.quote}&quot;
                      </p>
                    </CardContent>
                  </Card>
               ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 md:py-20 relative overflow-hidden bg-gradient-to-b from-background via-muted/10 to-background">
           <div className="container mx-auto px-4 sm:px-6 relative z-10">
            <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-3xl p-8 md:p-14 border border-primary/20 backdrop-blur-sm relative overflow-hidden text-center">
              <div className="relative z-10 max-w-2xl mx-auto">
                <h2 className="text-2xl md:text-3xl font-bold animate-fade-in">
                  Ready to Find Your Place?
                </h2>
                <p className="mt-3 text-sm text-muted-foreground animate-fade-in animation-delay-100">
                  Join thousands of students finding safe, affordable housing
                </p>
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in animation-delay-200">
                  <Link href="/register" className="w-full sm:w-auto">
                    <Button size="default" className="text-sm h-11 px-10 rounded-full w-full sm:w-auto">
                      Get Started for Free  
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-muted/30">
        <div className="container mx-auto py-8 px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground text-center md:text-left">
            &copy; 2025 Dormates. All rights reserved.
          </p>
          <div className="flex gap-6 md:gap-8 justify-center">
            {["About", "Contact", "Privacy", "Terms"].map((item) => (
               <Link
                 key={item}
                 href="#"
                 className="text-xs text-muted-foreground hover:text-foreground transition-colors"
               >
                 {item}
               </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}