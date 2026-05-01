import { Link, useLocation } from "wouter";
import { Heart, Activity, Map, LayoutDashboard, ClipboardList, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const navLinks = [
  { href: "/chw", label: "CHW Portal", icon: Activity },
  { href: "/intake", label: "New Patient", icon: ClipboardList },
  { href: "/map", label: "Outbreak Map", icon: Map },
  { href: "/admin", label: "Admin", icon: LayoutDashboard },
];

export default function Navbar() {
  const [location] = useLocation();
  const isLanding = location === "/";

  return (
    <nav className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex h-14 items-center justify-between">
        {/* Logo */}
        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer" data-testid="nav-logo">
            <div className="w-8 h-8 rounded-lg hero-gradient flex items-center justify-center">
              <Heart className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-teal-700 text-base">SasthyaSetu</span>
              <span className="hidden sm:block text-xs text-muted-foreground -mt-1">স্বাস্থ্য সেতু</span>
            </div>
          </div>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}>
              <Button
                variant={location === href ? "default" : "ghost"}
                size="sm"
                className={`gap-2 ${location === href ? "bg-teal-600 text-white hover:bg-teal-700" : "text-gray-600 hover:text-teal-700"}`}
                data-testid={`nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Button>
            </Link>
          ))}
        </div>

        {/* SDG Badge */}
        <div className="hidden sm:flex items-center gap-2">
          <span className="text-xs bg-teal-50 text-teal-700 border border-teal-200 rounded-full px-3 py-1 font-medium">
            🌍 SDG 3
          </span>
        </div>

        {/* Mobile hamburger */}
        <Sheet>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="sm" data-testid="nav-mobile-menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-64">
            <div className="flex flex-col gap-2 mt-6">
              <Link href="/">
                <Button variant="ghost" className="w-full justify-start gap-3 text-teal-700 font-semibold">
                  <Heart className="w-4 h-4" />
                  Home
                </Button>
              </Link>
              {navLinks.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href}>
                  <Button
                    variant={location === href ? "default" : "ghost"}
                    className={`w-full justify-start gap-3 ${location === href ? "bg-teal-600 text-white" : ""}`}
                    data-testid={`mobile-nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Button>
                </Link>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
}
