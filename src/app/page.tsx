import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MapPin, Menu, MessageSquare, Search, Users } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="bg-background text-foreground min-h-screen">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-sm animate-fade-in">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" className="text-2xl font-bold text-primary hover:scale-105 transition-transform duration-300">
            Dormates.
          </Link>
          <nav className="hidden items-center space-x-6 md:flex">
            <Link
              href="#features"
              className="text-sm font-medium hover:text-primary transition-all duration-300 hover:translate-y-[-2px]"
            >
              Features
            </Link>
            <Link
              href="#how-it-works"
              className="text-sm font-medium hover:text-primary transition-all duration-300 hover:translate-y-[-2px]"
            >
              How It Works
            </Link>
            <Link
              href="#testimonials"
              className="text-sm font-medium hover:text-primary transition-all duration-300 hover:translate-y-[-2px]"
            >
              Testimonials
            </Link>
          </nav>
          <div className="flex items-center space-x-2">
            <Link href="/login">
                <Button variant="ghost" className="hover:scale-105 transition-transform duration-300">Log In</Button>
            </Link>
            <Link href="register">
                <Button className="bg-primary hover:bg-primary/90 transition-all duration-300 hover:scale-105">Sign Up</Button>
            </Link>
          </div>
          <Button variant="ghost" size="icon" className="md:hidden hover:scale-105 transition-transform duration-300">
            <Menu className="h-6 w-6" />
          </Button>
        </div>
      </header>

      <main>
        <section className="py-20 md:py-32 overflow-hidden">
          <div className="container mx-auto text-center px-4">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-gray-900 animate-fade-up">
              Find Your Perfect{" "}
              <span className="text-primary">College Home</span> &{" "}
              <span className="text-secondary">Roommate</span>.
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground animate-fade-up animation-delay-100">
              Dormate makes it safe and easy for students to find affordable
              housing and connect with compatible roommates near campus.
            </p>
            <div className="mt-8 max-w-2xl mx-auto flex flex-col sm:flex-row items-center gap-4 p-4 bg-card border rounded-lg shadow-sm animate-fade-up animation-delay-200 hover:shadow-md transition-shadow duration-300">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Enter a university, city, or zip code..."
                  className="pl-10 h-12 text-base w-full focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                />
              </div>
              <Button size="lg" className="w-full sm:w-auto h-12 text-base hover:scale-105 transition-transform duration-300">
                Search
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground animate-fade-up animation-delay-300">
              Your journey to the perfect student life starts here.
            </p>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-16 bg-muted">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold animate-fade-in">
                Everything You Need For Student Living
              </h2>
              <p className="mt-2 text-muted-foreground animate-fade-in animation-delay-100">
                We&apos;ve built tools to make your housing search simple, safe,
                and social.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <Card className="text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-2 animate-fade-in animation-delay-100">
                <CardHeader>
                  <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit hover:scale-110 transition-transform duration-300">
                    <Search className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="mt-4">Advanced Search</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>
                    Filter by price, amenities, and campus proximity to find the
                    perfect place.
                  </p>
                </CardContent>
              </Card>
              <Card className="text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-2 animate-fade-in animation-delay-200">
                <CardHeader>
                  <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit hover:scale-110 transition-transform duration-300">
                    <Users className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="mt-4">Roommate Matching</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>
                    Create a profile with your lifestyle habits and find
                    compatible roommates.
                  </p>
                </CardContent>
              </Card>
              <Card className="text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-2 animate-fade-in animation-delay-300">
                <CardHeader>
                  <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit hover:scale-110 transition-transform duration-300">
                    <MessageSquare className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="mt-4">Secure Messaging</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>
                    Chat with potential roommates and landlords safely within
                    the app.
                  </p>
                </CardContent>
              </Card>
              <Card className="text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-2 animate-fade-in animation-delay-400">
                <CardHeader>
                  <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit hover:scale-110 transition-transform duration-300">
                    <MapPin className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="mt-4">Map-Based Browsing</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>
                    Visualize listings and their distance from campus with an
                    interactive map view.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold animate-fade-in">
                Get Started in 3 Simple Steps
              </h2>
              <p className="mt-2 text-muted-foreground animate-fade-in animation-delay-100">
                Finding your new home is easier than ever.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
              <div className="flex flex-col items-center text-center animate-fade-in animation-delay-100">
                <div className="flex items-center justify-center h-16 w-16 bg-secondary text-secondary-foreground rounded-full text-2xl font-bold hover:scale-110 transition-transform duration-300">
                  1
                </div>
                <h3 className="mt-4 text-xl font-semibold">
                  Create Your Profile
                </h3>
                <p className="mt-2 text-muted-foreground">
                  Tell us about yourself, your lifestyle, and what you&apos;re
                  looking for in a home and a roommate.
                </p>
              </div>
              <div className="flex flex-col items-center text-center animate-fade-in animation-delay-200">
                <div className="flex items-center justify-center h-16 w-16 bg-secondary text-secondary-foreground rounded-full text-2xl font-bold hover:scale-110 transition-transform duration-300">
                  2
                </div>
                <h3 className="mt-4 text-xl font-semibold">
                  Search & Discover
                </h3>
                <p className="mt-2 text-muted-foreground">
                  Browse listings and roommate profiles. Use our filters to
                  narrow down your options.
                </p>
              </div>
              <div className="flex flex-col items-center text-center animate-fade-in animation-delay-300">
                <div className="flex items-center justify-center h-16 w-16 bg-secondary text-secondary-foreground rounded-full text-2xl font-bold hover:scale-110 transition-transform duration-300">
                  3
                </div>
                <h3 className="mt-4 text-xl font-semibold">Connect & Chat</h3>
                <p className="mt-2 text-muted-foreground">
                  Once you find a match, use our secure messaging to connect and
                  plan your new living situation.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="py-16 bg-muted">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold animate-fade-in">What Students Are Saying</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-2 animate-fade-in animation-delay-100">
                <CardContent className="pt-6">
                  <div className="flex items-center mb-4">
                    <Avatar className="hover:scale-110 transition-transform duration-300">
                      <AvatarImage
                        src="https://i.pravatar.cc/150?img=1"
                        alt="Alex"
                      />
                      <AvatarFallback>AD</AvatarFallback>
                    </Avatar>
                    <div className="ml-4">
                      <p className="font-semibold">Alex Doe</p>
                      <p className="text-sm text-muted-foreground">
                        UCLA Student
                      </p>
                    </div>
                  </div>
                  <p className="text-foreground/80">
                    &quot;Dormate was a lifesaver! I found an amazing apartment
                    just 10 minutes from campus and a roommate who&apos;s become
                    a great friend.&quot;
                  </p>
                </CardContent>
              </Card>
              <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-2 animate-fade-in animation-delay-200">
                <CardContent className="pt-6">
                  <div className="flex items-center mb-4">
                    <Avatar className="hover:scale-110 transition-transform duration-300">
                      <AvatarImage
                        src="https://i.pravatar.cc/150?img=2"
                        alt="Maria"
                      />
                      <AvatarFallback>MG</AvatarFallback>
                    </Avatar>
                    <div className="ml-4">
                      <p className="font-semibold">Maria Garcia</p>
                      <p className="text-sm text-muted-foreground">
                        NYU Student
                      </p>
                    </div>
                  </div>
                  <p className="text-foreground/80">
                    &quot;The roommate matching feature is genius. It took the
                    guesswork out of finding someone I&apos;d actually get along
                    with.&quot;
                  </p>
                </CardContent>
              </Card>
              <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-2 animate-fade-in animation-delay-300">
                <CardContent className="pt-6">
                  <div className="flex items-center mb-4">
                    <Avatar className="hover:scale-110 transition-transform duration-300">
                      <AvatarImage
                        src="https://i.pravatar.cc/150?img=3"
                        alt="Sam"
                      />
                      <AvatarFallback>ST</AvatarFallback>
                    </Avatar>
                    <div className="ml-4">
                      <p className="font-semibold">Sam Taylor</p>
                      <p className="text-sm text-muted-foreground">
                        UT Austin Student
                      </p>
                    </div>
                  </div>
                  <p className="text-foreground/80">
                    &quot;So much easier and safer than scrolling through random
                    social media groups. Highly recommend for any student.&quot;
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20">
          <div className="container mx-auto text-center px-4">
            <h2 className="text-3xl md:text-4xl font-bold animate-fade-in">
              Ready to Find Your Place?
            </h2>
            <p className="mt-4 max-w-xl mx-auto text-muted-foreground animate-fade-in animation-delay-100">
              Create an account today and join a community of students finding
              their perfect home away from home.
            </p>
            <div className="mt-8 animate-fade-in animation-delay-200">
              <Link href="/register">
                  <Button size="lg" className="text-lg h-14 px-8 hover:scale-105 transition-transform duration-300">
                  Get Started for Free
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300">
        <div className="container mx-auto py-8 px-4 flex flex-col md:flex-row justify-between items-center">
          <p>&copy; 2025 Dormate. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link href="#" className="hover:text-white transition-colors duration-300">
              About
            </Link>
            <Link href="#" className="hover:text-white transition-colors duration-300">
              Contact
            </Link>
            <Link href="#" className="hover:text-white transition-colors duration-300">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-white transition-colors duration-300">
              Terms of Service
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}