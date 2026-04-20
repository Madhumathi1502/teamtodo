import Link from "next/link";
import { CheckSquare, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px]" />
      </div>
      
      <div className="relative z-10 container mx-auto px-4 flex flex-col items-center text-center gap-6 max-w-3xl">
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-4 shadow-xl shadow-primary/25">
          <CheckSquare className="w-8 h-8 text-primary-foreground" />
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-foreground">
          Welcome to <span className="text-primary">Zynkora</span>
        </h1>
        
        <p className="text-xl text-muted-foreground mt-4 leading-relaxed max-w-2xl text-balance">
          The all-in-one ecosystem for professional teams. Manage tasks, collaborate in real-time, and ship faster with clarity and precision.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <Link href="/signup">
            <Button size="lg" className="h-12 px-8 text-base shadow-lg shadow-primary/25">
              Create Your Team <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="h-12 px-8 text-base bg-background/50 backdrop-blur-sm border-border">
              Sign In
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}