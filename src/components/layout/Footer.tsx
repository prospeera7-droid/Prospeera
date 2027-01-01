import { Link } from 'react-router-dom';
import { Linkedin, Instagram, Facebook, MoveUp, Mail, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { navLinks, serviceLinks } from '@/lib/links';

export function Footer() {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <footer className="border-t bg-background/95 relative z-10 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <Link to="/">
              <img
                src="/logo.png"
                alt="Prospeera Logo"
                className="h-auto w-[200px] sm:w-[230px] object-contain"
              />
            </Link>
            <p className="text-muted-foreground mt-2 text-sm">
              Operating Behind the Numbers.
            </p>
            <div className="mt-4 space-y-1.5 text-sm text-muted-foreground">
              <a
                href="mailto:info@prospeera.com"
                className="flex items-center gap-2 hover:text-primary transition-colors"
              >
                <Mail className="h-4 w-4 shrink-0" />
                <span>info@prospeera.com</span>
              </a>
              <a
                href="tel:+917046292214"
                className="flex items-center gap-2 hover:text-primary transition-colors tabular-nums"
              >
                <Phone className="h-4 w-4 shrink-0" />
                <span>+91 7046292214</span>
              </a>
            </div>
          </div>

          <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <h3 className="font-semibold tracking-wider uppercase text-sm">Navigation</h3>
              <ul className="mt-4 space-y-2">
                {navLinks.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      to={href}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold tracking-wider uppercase text-sm">Services</h3>
              <ul className="mt-4 space-y-2">
                {serviceLinks.map(({ href, label }, index) => (
                  <li key={`${label}-${index}`}>
                    <Link
                      to={href}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-4">
              <div>
                <h3 className="font-semibold tracking-wider uppercase text-sm">Follow Us</h3>
                <div className="mt-4 flex space-x-4">
                  <a
                    href="https://www.linkedin.com/company/prospeera/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
                  </a>
                  <a
                    href="https://www.instagram.com/prospeera_07?igsh=MTg2b2dvODh4cW9oOQ=="
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                  >
                    <Instagram className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
                  </a>
                  <a
                    href="https://www.facebook.com/profile.php?id=61586188198246&sk=about"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                  >
                    <Facebook className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
                  </a>
                </div>
              </div>
              <h3 className="text-2xl lg:text-3xl font-bold leading-tight">
                Prospeera Means Progress
              </h3>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t pt-8 flex justify-between items-center gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <p>{`© ${year} Prospeera Global Accounting Pvt Ltd. All rights reserved.`}</p>
            <Link to="/admin" className="text-xs hover:text-primary transition-colors">
              Admin
            </Link>
          </div>
          <Button variant="outline" size="icon" onClick={scrollToTop} aria-label="Back to top">
            <MoveUp className="h-5 w-5" />
          </Button>
        </div>
      </div>
      <div className="w-full text-center py-4 overflow-hidden">
        <span className="font-headline text-[4rem] sm:text-[8rem] md:text-[12rem] lg:text-[16rem] font-black text-foreground/5 leading-none select-none tracking-tighter transition-colors hover:text-primary">
          PROSPEERA
        </span>
      </div>
    </footer>
  );
}
