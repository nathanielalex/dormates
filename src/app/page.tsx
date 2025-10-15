"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Menu, MessageSquare, Search, Users } from "lucide-react";
import Link from "next/link";
import { HeroSection } from "@/components/HeroSection";
import React from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const auth = useAuth();
  const router = useRouter();
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const targetId = e.currentTarget.href.split("#")[1];
    const targetElement = document.getElementById(targetId);

    if (targetElement) {
      targetElement.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const handleDashboardClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    if (auth.user?.role == "student") {
      router.push("/user/dashboard") 
    } else if (auth.user?.role == "owner") {
      router.push("/owner/dashboard")
    }
  }

  return (
    <div className="bg-background text-foreground min-h-screen">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/40 animate-fade-in">
        <div className="container mx-auto flex h-14 items-center justify-between px-4 md:px-6">
          <Link
            href="/"
            className="text-xl font-bold italic text-primary hover:opacity-80 transition-opacity"
          >
            Dormates.
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <Link
              href="#features"
              onClick={handleNavClick}
              className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Features
            </Link>
            <Link
              href="#how-it-works"
              onClick={handleNavClick}
              className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              How It Works
            </Link>
            <Link
              href="#testimonials"
              onClick={handleNavClick}
              className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Testimonials
            </Link>
            {auth.user ? (
              <Link
                href=""
                className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                onClick={handleDashboardClick}
              >
                Dashboard
              </Link>
            ) : ("")}
          </nav>
          <div className="flex items-center gap-2">
            {auth.user ? (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs h-8 hover:bg-muted"
                onClick={auth.signOut}
              >
                Log Out
              </Button>
            ) : (
              <>
                <Link href="/login" className="hidden sm:block">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs h-8 hover:bg-muted"
                  >
                    Log In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="text-xs h-8 rounded-full">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
          <Button variant="ghost" size="icon" className="md:hidden h-8 w-8">
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <main>
        <HeroSection />

        <section
          id="features"
          className="py-16 md:py-15 mt-30 bg-foreground/5 h-screen  flex justify-center items-center relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl"></div>
          <div className="absolute top-0 left-0 w-full h-20 bg-gradient-to-b from-muted/10 to-transparent"></div>

          <div className="max-w-[75%] mx-auto px-4 relative z-10">
            <div className="text-center mb-16">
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="group text-center hover:shadow-xl hover:scale-105 hover:-translate-y-2 transition-all duration-500 border border-border/50 bg-card/50 backdrop-blur-sm animate-fade-in animation-delay-100 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <CardHeader className="pb-4 relative z-10">
                  <div className="mx-auto bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl p-4 w-fit group-hover:scale-110 transition-transform duration-500">
                    <Search className="h-7 w-7 text-primary" />
                  </div>
                  <CardTitle className="mt-4 text-base font-bold">
                    Advanced Search
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 relative z-10">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Filter by price, amenities, and campus proximity
                  </p>
                </CardContent>
              </Card>
              <Card className="group text-center hover:shadow-xl hover:scale-105 hover:-translate-y-2 transition-all duration-500 border border-border/50 bg-card/50 backdrop-blur-sm animate-fade-in animation-delay-200 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <CardHeader className="pb-4 relative z-10">
                  <div className="mx-auto bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl p-4 w-fit group-hover:scale-110 transition-transform duration-500">
                    <Users className="h-7 w-7 text-primary" />
                  </div>
                  <CardTitle className="mt-4 text-base font-bold">
                    Roommate Matching
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 relative z-10">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Find compatible roommates based on lifestyle
                  </p>
                </CardContent>
              </Card>
              <Card className="group text-center hover:shadow-xl hover:scale-105 hover:-translate-y-2 transition-all duration-500 border border-border/50 bg-card/50 backdrop-blur-sm animate-fade-in animation-delay-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <CardHeader className="pb-4 relative z-10">
                  <div className="mx-auto bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl p-4 w-fit group-hover:scale-110 transition-transform duration-500">
                    <MessageSquare className="h-7 w-7 text-primary" />
                  </div>
                  <CardTitle className="mt-4 text-base font-bold">
                    Secure Messaging
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 relative z-10">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Chat safely with roommates and landlords
                  </p>
                </CardContent>
              </Card>
              <Card className="group text-center hover:shadow-xl hover:scale-105 hover:-translate-y-2 transition-all duration-500 border border-border/50 bg-card/50 backdrop-blur-sm animate-fade-in animation-delay-400 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <CardHeader className="pb-4 relative z-10">
                  <div className="mx-auto bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl p-4 w-fit group-hover:scale-110 transition-transform duration-500">
                    <MapPin className="h-7 w-7 text-primary" />
                  </div>
                  <CardTitle className="mt-4 text-base font-bold">
                    Map View
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 relative z-10">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Visualize distance from campus interactively
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* How It Works Section */}

        <section
          id="how-it-works"
          className="py-16 md:py-20 bg-gradient-to-b from-background via-muted/20 to-muted/10 relative overflow-hidden"
        >
          {/* Smooth transition from previous section */}
          <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-background to-transparent"></div>

          {/* Animated background elements */}
          <div className="absolute top-10 right-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-20 left-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl"></div>

          {/* Floating dots decoration */}
          <div
            className="absolute top-20 left-20 w-2 h-2 bg-primary/40 rounded-full animate-ping"
            style={{ animationDuration: "3s" }}
          ></div>
          <div
            className="absolute top-40 right-40 w-2 h-2 bg-secondary/40 rounded-full animate-ping"
            style={{ animationDuration: "4s", animationDelay: "1s" }}
          ></div>
          <div
            className="absolute bottom-40 left-1/3 w-2 h-2 bg-primary/40 rounded-full animate-ping"
            style={{ animationDuration: "5s", animationDelay: "2s" }}
          ></div>

          {/* Bottom blend */}
          <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-muted/10 to-transparent"></div>

          <div className="max-w-[70%] mx-auto px-4 relative z-10">
            <div className="flex justify-center mb-4">
              <span className="text-xs font-semibold items-center text-primary bg-primary/10 px-3 py-1 rounded-full">
                Features
              </span>
            </div>
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-4xl font-bold animate-fade-in bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                How It Works
              </h2>
              <p className="mt-1 text-base text-muted-foreground animate-fade-in animation-delay-100 max-w-md mx-auto">
                Get started in 3 simple steps
              </p>
            </div>

            <div className="relative">
              {/* Horizontal line for desktop */}
              <div className="hidden md:block absolute top-7 left-1/6 right-1/6 h-0.5 bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20 animate-pulse-slow -z-10"></div>

              {/* Vertical line for mobile */}
              <div className="block md:hidden absolute left-1/2 top-8 bottom-8 w-0.5 bg-gradient-to-b from-primary/20 via-primary/40 to-primary/20 animate-pulse-slow -z-10"></div>

              {/* Steps */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 relative">
                {/* Step 1 */}
                <div className="group relative flex md:block flex-col items-center">
                  <div className="flex flex-col items-center text-center animate-fade-up animation-delay-100">
                    <div className="relative mb-6">
                      <div className="absolute inset-0 bg-primary/30 rounded-full animate-ping-slow opacity-60 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div
                        className="relative flex items-center justify-center h-16 w-16 
            bg-primary text-primary-foreground
            rounded-full text-xl font-bold 
            border-2 border-primary 
            group-hover:scale-110 
            transition-all duration-300 shadow-lg"
                      >
                        1
                        <div className="absolute -inset-1 bg-primary/40 rounded-full blur-sm group-hover:blur-md transition-all duration-300 opacity-0 group-hover:opacity-100"></div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <h3 className="text-lg font-semibold group-hover:text-primary transition-colors duration-300">
                        Create Profile
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed group-hover:text-foreground/80 transition-colors duration-300">
                        Share your lifestyle, preferences, and what you&apos;re
                        looking for in a home
                      </p>
                    </div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="group relative flex md:block flex-col items-center mt-8 md:mt-0">
                  <div className="flex flex-col items-center text-center animate-fade-up animation-delay-200">
                    <div className="relative mb-6">
                      <div className="absolute inset-0 bg-primary/30 rounded-full animate-ping-slow opacity-60 animation-delay-300 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div
                        className="relative flex items-center justify-center h-16 w-16 
            bg-primary text-primary-foreground
            rounded-full text-xl font-bold 
            border-2 border-primary 
            group-hover:scale-110 
            transition-all duration-300 shadow-lg"
                      >
                        2
                        <div className="absolute -inset-1 bg-primary/40 rounded-full blur-sm group-hover:blur-md transition-all duration-300 opacity-0 group-hover:opacity-100"></div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <h3 className="text-lg font-semibold group-hover:text-primary transition-colors duration-300">
                        Search & Filter
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed group-hover:text-foreground/80 transition-colors duration-300">
                        Browse verified listings and find compatible roommates
                        with smart matching
                      </p>
                    </div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="group relative flex md:block flex-col items-center mt-8 md:mt-0">
                  <div className="flex flex-col items-center text-center animate-fade-up animation-delay-300">
                    <div className="relative mb-6">
                      <div className="absolute inset-0 bg-primary/30 rounded-full animate-ping-slow opacity-60 animation-delay-600 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div
                        className="relative flex items-center justify-center h-16 w-16 
            bg-primary text-primary-foreground
            rounded-full text-xl font-bold 
            border-2 border-primary 
            group-hover:scale-110 
            transition-all duration-300 shadow-lg"
                      >
                        3
                        <div className="absolute -inset-1 bg-primary/40 rounded-full blur-sm group-hover:blur-md transition-all duration-300 opacity-0 group-hover:opacity-100"></div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <h3 className="text-lg font-semibold group-hover:text-primary transition-colors duration-300">
                        Connect & Move In
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed group-hover:text-foreground/80 transition-colors duration-300">
                        Message securely, meet virtually, and finalize your
                        perfect living situation
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <div className="text-center mt-12 animate-fade-up animation-delay-500">
              <Button className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-full font-semibold hover:scale-105 hover:shadow-lg transition-all duration-300 group">
                <span className="group-hover:scale-105 transition-transform duration-300">
                  Start Your Journey
                </span>
                <svg
                  className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5-5 5M6 12h12"
                  />
                </svg>
              </Button>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section
          id="testimonials"
          className="py-16 md:py-20 bg-gradient-to-b from-muted/10 via-muted/15 to-background relative overflow-hidden"
        >
          {/* Smooth transition from previous section */}
          <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-muted/10 to-transparent"></div>

          {/* Geometric background patterns */}
          <div className="absolute top-0 left-0 w-full h-full opacity-5">
            <div
              className="absolute top-20 left-10 w-32 h-32 border-2 border-primary/30 rounded-lg rotate-12 animate-pulse"
              style={{ animationDuration: "4s" }}
            ></div>
            <div
              className="absolute top-40 right-20 w-24 h-24 border-2 border-secondary/30 rounded-full animate-pulse"
              style={{ animationDuration: "5s", animationDelay: "1s" }}
            ></div>
            <div
              className="absolute bottom-20 left-1/4 w-40 h-40 border-2 border-primary/30 rounded-lg -rotate-6 animate-pulse"
              style={{ animationDuration: "6s", animationDelay: "2s" }}
            ></div>
          </div>

          {/* Gradient orbs */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-secondary/10 to-transparent rounded-full blur-3xl"></div>

          {/* Bottom blend */}
          <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-background to-transparent"></div>

          <div className="max-w-[75%] mx-auto px-4 relative z-10">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold animate-fade-in">
                Student Stories
              </h2>
              <p className="mt-2 text-sm text-muted-foreground animate-fade-in animation-delay-100">
                Hear from our community
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="hover:shadow-md transition-all duration-300 border-0 animate-fade-in animation-delay-100">
                <CardContent className="pt-6 pb-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src="https://i.pravatar.cc/150?img=1"
                        alt="Alex"
                      />
                      <AvatarFallback>AD</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-semibold">Alex Doe</p>
                      <p className="text-xs text-muted-foreground">
                        UCLA Student
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    &quot;Found an amazing apartment 10 min from campus and a
                    roommate who became a great friend.&quot;
                  </p>
                </CardContent>
              </Card>
              <Card className="hover:shadow-md transition-all duration-300 border-0 animate-fade-in animation-delay-200">
                <CardContent className="pt-6 pb-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src="https://i.pravatar.cc/150?img=2"
                        alt="Maria"
                      />
                      <AvatarFallback>MG</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-semibold">Maria Garcia</p>
                      <p className="text-xs text-muted-foreground">
                        NYU Student
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    &quot;The roommate matching is genius. No more guesswork
                    finding someone compatible.&quot;
                  </p>
                </CardContent>
              </Card>
              <Card className="hover:shadow-md transition-all duration-300 border-0 animate-fade-in animation-delay-300">
                <CardContent className="pt-6 pb-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src="https://i.pravatar.cc/150?img=3"
                        alt="Sam"
                      />
                      <AvatarFallback>ST</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-semibold">Sam Taylor</p>
                      <p className="text-xs text-muted-foreground">
                        UT Austin Student
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    &quot;Much safer than social media groups. Highly recommend
                    for students.&quot;
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 md:py-20 relative overflow-hidden bg-gradient-to-b from-background via-muted/10 to-background">
          {/* Smooth transition from previous section */}
          <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-background to-transparent"></div>

          {/* Animated background mesh */}
          <div className="absolute top-0 left-0 w-full h-full">
            <div
              className="absolute top-10 left-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-pulse"
              style={{ animationDuration: "7s" }}
            ></div>
            <div
              className="absolute bottom-10 right-10 w-80 h-80 bg-secondary/10 rounded-full blur-3xl animate-pulse"
              style={{ animationDuration: "8s", animationDelay: "1.5s" }}
            ></div>
            <div
              className="absolute top-1/2 left-1/4 w-48 h-48 bg-primary/5 rounded-full blur-2xl animate-pulse"
              style={{ animationDuration: "6s", animationDelay: "3s" }}
            ></div>
          </div>

          {/* Sparkle effects */}
          <div
            className="absolute top-20 right-1/4 w-1 h-1 bg-primary/60 rounded-full animate-ping"
            style={{ animationDuration: "2s" }}
          ></div>
          <div
            className="absolute bottom-32 left-1/4 w-1 h-1 bg-secondary/60 rounded-full animate-ping"
            style={{ animationDuration: "3s", animationDelay: "1s" }}
          ></div>
          <div
            className="absolute top-1/3 right-1/3 w-1 h-1 bg-primary/60 rounded-full animate-ping"
            style={{ animationDuration: "2.5s", animationDelay: "0.5s" }}
          ></div>

          {/* Bottom blend to footer */}
          <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-background to-transparent"></div>

          <div className="max-w-[75%] mx-auto text-center px-4 relative z-10">
            <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-3xl p-10 md:p-14 border border-primary/20 backdrop-blur-sm relative overflow-hidden">
              {/* Inner glow effect */}
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-secondary/5 opacity-50"></div>
              <div className="relative z-10">
                <h2 className="text-2xl md:text-3xl font-bold animate-fade-in">
                  Ready to Find Your Place?
                </h2>
                <p className="mt-3 text-sm text-muted-foreground animate-fade-in animation-delay-100">
                  Join thousands of students finding safe, affordable housing
                </p>
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in animation-delay-200">
                  <Link href="/register">
                    <Button
                      size="default"
                      className="text-sm h-11 px-10 rounded-full"
                    >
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
        <div className="max-w-[75%] mx-auto py-8 px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            &copy; 2025 Dormates. All rights reserved.
          </p>
          <div className="flex gap-8">
            <Link
              href="#"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              About
            </Link>
            <Link
              href="#"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Contact
            </Link>
            <Link
              href="#"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Privacy
            </Link>
            <Link
              href="#"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
