import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/services', label: 'Services' },
  { href: '/insights', label: 'Insights' },
  { href: '/contact', label: 'Contact' },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setIsScrolled(y > 10);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-5 pt-4 pointer-events-none"
      style={{ transform: 'translate3d(0, 0, 0)' }}
    >
      <div
        className={cn(
          'pointer-events-auto relative mx-auto max-w-7xl flex h-20 items-center justify-between gap-8 px-4 md:px-6 rounded-lg transition-[background-color,box-shadow,border-color] duration-200 border',
          isScrolled || isOpen
            ? 'bg-background/95 shadow-lg border-border'
            : 'bg-background/80 shadow-none border-transparent'
        )}
      >
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center cursor-pointer whitespace-nowrap shrink-0 focus:outline-none"
          aria-label="Prospeera Home"
        >
          <img
            src="/logo.png"
            alt="Prospeera Logo"
            className="h-9 sm:h-11 w-auto object-contain"
          />
        </button>

        <nav className="hidden md:flex items-center space-x-6">
          {navLinks.map(({ href, label }) => {
            const isActive =
              href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link
                key={href}
                to={href}
                className={cn(
                  'text-sm font-medium whitespace-nowrap shrink-0 hover:underline underline-offset-4 transition-colors',
                  isActive ? 'text-primary font-semibold' : 'text-foreground'
                )}
              >
                {label}
              </Link>
            );
          })}
          <Button asChild className="whitespace-nowrap shrink-0">
            <a
              href="https://calendly.com/prospeera7"
              target="_blank"
              rel="noopener noreferrer"
            >
              Schedule a Call
            </a>
          </Button>
        </nav>

        <div className="md:hidden shrink-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>

        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-1 md:hidden bg-background border border-border rounded-lg shadow-xl">
            <nav className="flex flex-col space-y-2 p-4">
              {navLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  to={href}
                  className={cn(
                    'text-lg font-medium hover:bg-accent p-2 rounded-md transition-colors',
                    pathname === href && 'text-primary bg-accent/60'
                  )}
                  onClick={() => setIsOpen(false)}
                >
                  {label}
                </Link>
              ))}
              <a
                href="https://calendly.com/prospeera7"
                target="_blank"
                rel="noopener noreferrer"
                className="text-lg font-medium hover:bg-accent p-2 rounded-md transition-colors"
                onClick={() => setIsOpen(false)}
              >
                Schedule a Call
              </a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
