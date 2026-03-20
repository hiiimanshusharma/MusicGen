import Link from "next/link";

/**
 * Footer component (FR-003).
 * Contains: Pricing, Contact, Terms, Privacy links.
 */
export default function Footer() {
  return (
    <footer id="contact" className="bg-surface-950 border-t border-surface-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <span className="text-2xl font-display font-bold gradient-text">
              MusicGen
            </span>
            <p className="text-surface-200 text-sm mt-3">
              Turn your stories into personalized AI-generated songs for every occasion.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link href="#how-it-works" className="text-sm text-surface-200 hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="#pricing" className="text-sm text-surface-200 hover:text-white transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="text-sm text-surface-200 hover:text-white transition-colors">
                  Gallery
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-semibold mb-4">Legal</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/terms" className="text-sm text-surface-200 hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-sm text-surface-200 hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/refund" className="text-sm text-surface-200 hover:text-white transition-colors">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-2">
              <li>
                <a href="mailto:support@musicgen.com" className="text-sm text-surface-200 hover:text-white transition-colors">
                  support@musicgen.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-surface-800 mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-surface-200">
            © {new Date().getFullYear()} MusicGen. All rights reserved.
          </p>
          <p className="text-xs text-surface-200">
            Users receive full ownership rights: personal, commercial, royalty-free, worldwide.
          </p>
        </div>
      </div>
    </footer>
  );
}
