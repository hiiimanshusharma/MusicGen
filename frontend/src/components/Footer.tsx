import Link from "next/link";

/**
 * Footer component (FR-003).
 * Contains: Pricing, Contact, Terms, Privacy links.
 */
export default function Footer() {
  return (
    <footer id="contact" className="bg-surface-950 border-t border-surface-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <span className="text-xl font-display font-bold gradient-text tracking-tight">
              MusicGen
            </span>
            <p className="text-surface-400 text-sm mt-3 leading-relaxed">
              Turn your stories into personalized songs for every occasion.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-surface-200 font-medium text-sm mb-4 uppercase tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link href="#how-it-works" className="text-sm text-surface-400 hover:text-surface-50 transition-colors duration-200">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="#pricing" className="text-sm text-surface-400 hover:text-surface-50 transition-colors duration-200">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="text-sm text-surface-400 hover:text-surface-50 transition-colors duration-200">
                  Gallery
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-surface-200 font-medium text-sm mb-4 uppercase tracking-wider">
              Legal
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link href="/terms" className="text-sm text-surface-400 hover:text-surface-50 transition-colors duration-200">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-sm text-surface-400 hover:text-surface-50 transition-colors duration-200">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/refund" className="text-sm text-surface-400 hover:text-surface-50 transition-colors duration-200">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-surface-200 font-medium text-sm mb-4 uppercase tracking-wider">
              Contact Us
            </h4>
            <ul className="space-y-2.5">
              <li>
                <a href="mailto:support@musicgen.com" className="text-sm text-surface-400 hover:text-surface-50 transition-colors duration-200">
                  support@musicgen.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-surface-800/50 mt-10 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-surface-500">
            © {new Date().getFullYear()} MusicGen. All rights reserved.
          </p>
          <p className="text-xs text-surface-500">
            Users receive full ownership rights: personal, commercial, royalty-free, worldwide.
          </p>
        </div>
      </div>
    </footer>
  );
}
