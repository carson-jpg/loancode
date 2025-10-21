import { Button } from "@/components/ui/button";
import { ArrowRight, Shield, TrendingUp, FileCheck } from "lucide-react";
import heroImage from "@/assets/hero-finance.jpg";

const Hero = () => {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-hero opacity-95" />
      <div className="absolute inset-0 opacity-10">
        <img 
          src={heroImage} 
          alt="Financial Dashboard" 
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="relative container mx-auto px-4 py-24 md:py-32">
        <div className="max-w-3xl">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Smart Loan Management
            <span className="block text-accent">Made Simple</span>
          </h1>
          <p className="text-lg md:text-xl text-white/90 mb-8 leading-relaxed">
            Streamline your lending operations with comprehensive borrower tracking, 
            automated payment monitoring, and intelligent reporting tools.
          </p>
          
          <div className="flex flex-wrap gap-4 mb-12">
            <Button variant="hero" size="lg" className="gap-2">
              Start Free Trial <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="lg" className="bg-white/10 text-white border-white/20 hover:bg-white/20">
              Watch Demo
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center gap-3 text-white">
              <div className="p-2 rounded-lg bg-white/10">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Secure & Compliant</p>
                <p className="text-xs text-white/70">Bank-grade security</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-white">
              <div className="p-2 rounded-lg bg-white/10">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Smart Analytics</p>
                <p className="text-xs text-white/70">Real-time insights</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-white">
              <div className="p-2 rounded-lg bg-white/10">
                <FileCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Easy Documentation</p>
                <p className="text-xs text-white/70">Digital records</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
