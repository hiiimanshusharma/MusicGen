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
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-display font-bold gradient-text">
              MusicGen
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="#how-it-works"
              className="text-sm text-surface-200 hover:text-white transition-colors"
            >
              How It Works
            </Link>
            <Link
              href="#pricing"
              className="text-sm text-surface-200 hover:text-white transition-colors"
            >
              Pricing
            </Link>
            {loggedIn && (
              <Link
                href="/dashboard"
                className="text-sm text-surface-200 hover:text-white transition-colors"
              >
                My Songs
              </Link>
            )}
            <Link
              href="#contact"
              className="text-sm text-surface-200 hover:text-white transition-colors"
            >
              Contact Us
            </Link>

            {loggedIn ? (
              <div className="flex items-center gap-4">
                <span className="text-sm text-surface-200">
                  {user?.name}
                </span>
                <button
                  onClick={logout}
                  className="text-sm text-surface-200 hover:text-white transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                href="/create"
                className="px-5 py-2 rounded-full btn-shimmer text-white text-sm font-semibold"
              >
                Login
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden text-white p-2"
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
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileOpen && (
          <div className="md:hidden py-4 space-y-3 animate-fade-in">
            <Link
              href="#how-it-works"
              className="block text-surface-200 hover:text-white"
            >
              How It Works
            </Link>
            <Link
              href="#pricing"
              className="block text-surface-200 hover:text-white"
            >
              Pricing
            </Link>
            {loggedIn && (
              <Link
                href="/dashboard"
                className="block text-surface-200 hover:text-white"
              >
                My Songs
              </Link>
            )}
            <Link
              href="#contact"
              className="block text-surface-200 hover:text-white"
            >
              Contact Us
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
