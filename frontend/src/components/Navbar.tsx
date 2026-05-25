"use client";

import { useState } from "react";
import Link from "next/link";
import { isAuthenticated, getUser, logout } from "@/services/auth";

/**
 * Navigation bar component (FR-002).
 * Contains: Logo | How It Works | Pricing | My Songs | Contact Us | Login
 */
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = typeof window !== "undefined" ? getUser() : null;
  const loggedIn = typeof window !== "undefined" ? isAuthenticated() : false;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 cursor-pointer">
            <span className="text-xl font-display font-bold gradient-text tracking-tight">
              MusicGen
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="#how-it-works"
              className="text-sm text-surface-400 hover:text-surface-50 transition-colors duration-200 cursor-pointer"
            >
              How It Works
            </Link>
            <Link
              href="#pricing"
              className="text-sm text-surface-400 hover:text-surface-50 transition-colors duration-200 cursor-pointer"
            >
              Pricing
            </Link>
            {loggedIn && (
              <Link
                href="/dashboard"
                className="text-sm text-surface-400 hover:text-surface-50 transition-colors duration-200 cursor-pointer"
              >
                My Songs
              </Link>
            )}
            <Link
              href="#contact"
              className="text-sm text-surface-400 hover:text-surface-50 transition-colors duration-200 cursor-pointer"
            >
              Contact Us
            </Link>

            {loggedIn ? (
              <div className="flex items-center gap-4">
                <span className="text-sm text-surface-400">
                  {user?.name}
                </span>
                <button
                  onClick={logout}
                  className="text-sm text-surface-400 hover:text-surface-50 transition-colors duration-200 cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-5">
                <Link
                  href="/create"
                  className="text-sm text-surface-400 hover:text-surface-50 transition-colors duration-200 cursor-pointer"
                >
                  Login
                </Link>
                <Link
                  href="/create"
                  className="px-5 py-2 rounded-full btn-accent text-sm"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden text-surface-200 p-2 cursor-pointer"
            aria-label="Toggle menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {mobileOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileOpen && (
          <div className="md:hidden py-4 space-y-3 animate-fade-in border-t border-surface-800/50">
            <Link
              href="#how-it-works"
              className="block text-surface-400 hover:text-surface-50 transition-colors duration-200 py-1"
            >
              How It Works
            </Link>
            <Link
              href="#pricing"
              className="block text-surface-400 hover:text-surface-50 transition-colors duration-200 py-1"
            >
              Pricing
            </Link>
            {loggedIn && (
              <Link
                href="/dashboard"
                className="block text-surface-400 hover:text-surface-50 transition-colors duration-200 py-1"
              >
                My Songs
              </Link>
            )}
            <Link
              href="#contact"
              className="block text-surface-400 hover:text-surface-50 transition-colors duration-200 py-1"
            >
              Contact Us
            </Link>
            {!loggedIn && (
              <>
                <Link
                  href="/create"
                  className="block text-surface-400 hover:text-surface-50 transition-colors duration-200 py-1"
                >
                  Login
                </Link>
                <Link
                  href="/create"
                  className="inline-block mt-2 px-5 py-2 rounded-full btn-accent text-sm"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
