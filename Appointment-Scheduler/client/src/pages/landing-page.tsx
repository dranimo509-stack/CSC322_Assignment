import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import heroImage from "@assets/generated_images/modern_bright_medical_clinic_waiting_area.png";
import { Calendar, Shield, Clock, Star } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="container mx-auto px-4 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
            <Calendar className="h-5 w-5 text-white" />
          </div>
          <span className="font-serif text-xl font-bold text-primary">DocBook</span>
        </div>
        <div className="flex gap-4">
          <Link href="/auth">
            <Button variant="ghost">Login</Button>
          </Link>
          <Link href="/auth?tab=register">
            <Button>Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative h-[600px] flex items-center">
          <div className="absolute inset-0 z-0">
            <img 
              src={heroImage} 
              alt="Medical Clinic" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-transparent" />
          </div>
          
          <div className="container mx-auto px-4 relative z-10 grid md:grid-cols-2">
            <div className="space-y-6 max-w-xl">
              <Badge>Trusted by 10,000+ Patients</Badge>
              <h1 className="text-5xl md:text-6xl font-serif font-bold text-slate-900 leading-tight">
                Your Health, <br/>
                <span className="text-primary">Prioritized.</span>
              </h1>
              <p className="text-xl text-slate-600 leading-relaxed">
                Book appointments with top-rated specialists in seconds. 
                Skip the phone calls and waiting rooms.
              </p>
              <div className="flex gap-4 pt-4">
                <Link href="/auth?tab=register">
                  <Button size="lg" className="h-12 px-8 text-lg shadow-lg shadow-primary/20">
                    Book Appointment
                  </Button>
                </Link>
                <Link href="/auth">
                  <Button size="lg" variant="outline" className="h-12 px-8 text-lg bg-white/50 backdrop-blur-sm">
                    Patient Portal
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-24 bg-white">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-3 gap-12">
              <div className="space-y-4">
                <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <Clock className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">Real-time Availability</h3>
                <p className="text-muted-foreground">See doctor schedules in real-time and book slots that work for you instantly.</p>
              </div>
              <div className="space-y-4">
                <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <Shield className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">Secure & Private</h3>
                <p className="text-muted-foreground">Your medical data is encrypted and protected with enterprise-grade security.</p>
              </div>
              <div className="space-y-4">
                <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <Star className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">Top Specialists</h3>
                <p className="text-muted-foreground">Access a network of verified, board-certified medical professionals.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <footer className="py-8 bg-slate-50 border-t">
         <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
           <p>© 2025 DocBook Platform. Demo Prototype.</p>
         </div>
      </footer>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary/10 text-primary hover:bg-primary/20 mb-4">
      {children}
    </div>
  );
}
