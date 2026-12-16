import { Linkedin, Instagram, Mail, Phone, Facebook } from "lucide-react";
import { Link } from "react-router-dom";
import { FaTiktok } from "react-icons/fa";

const links: [string, string][] = [
  ["What you get", "/#engagements"],
  ["Case studies", "/#case-studies"],
  ["FAQ", "/#faq"],
  ["Training and workshops", "/work-with-me"],
  ["Blog", "/blog"],
  ["Build log", "/builds"],
  ["About and full CV", "/about"],
  ["Contact", "/#contact"],
];

const socials = [
  { href: "https://www.linkedin.com/in/rihards-ze/", label: "LinkedIn profile", Icon: Linkedin },
  { href: "https://www.instagram.com/rihards.ze/", label: "Instagram profile", Icon: Instagram },
  { href: "https://www.tiktok.com/@rihards.ze", label: "TikTok profile", Icon: FaTiktok },
  { href: "https://www.facebook.com/profile.php?id=100000487541249", label: "Facebook profile", Icon: Facebook },
];

const Footer = () => (
  <footer className="container mt-[72px] md:mt-28">
    <div className="border-t border-border py-12 md:py-14 grid md:grid-cols-[1.2fr_1fr_1fr] gap-10">
      <div>
        <p className="font-extrabold text-white text-lg tracking-[-0.02em]">Rihards Zeila</p>
        <p className="text-sm leading-relaxed text-muted-foreground mt-3 max-w-xs">
          I set up AI that does the repetitive marketing work, and teach your team to run it.
        </p>
      </div>

      <nav aria-label="Footer" className="grid grid-cols-2 md:grid-cols-1 gap-y-2 gap-x-6">
        {links.map(([label, to]) => (
          <Link key={to} to={to} className="text-sm text-muted-foreground hover:text-white transition-colors">
            {label}
          </Link>
        ))}
      </nav>

      <div>
        <div className="space-y-2.5 mb-6 text-sm">
          <a href="mailto:rihards.zeila@gmail.com" className="flex items-center gap-2.5 text-muted-foreground hover:text-white transition-colors">
            <Mail className="w-4 h-4" aria-hidden="true" />
            rihards.zeila@gmail.com
          </a>
          <a href="tel:+37126673384" className="flex items-center gap-2.5 text-muted-foreground hover:text-white transition-colors">
            <Phone className="w-4 h-4" aria-hidden="true" />
            +371 26673384
          </a>
        </div>
        <div className="flex gap-4">
          {socials.map(({ href, label, Icon }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="text-muted-foreground hover:text-white transition-colors">
              <Icon className="w-5 h-5" />
            </a>
          ))}
        </div>
      </div>
    </div>

    <div className="border-t border-border py-6 flex flex-col sm:flex-row justify-between gap-2 text-[13px] text-muted-foreground">
      <p>© 2026 Rihards Zeila. All rights reserved.</p>
      <p>
        Designed by{" "}
        <a href="https://marketingaskola.lv" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">
          marketingaskola.lv
        </a>
      </p>
    </div>
  </footer>
);

export default Footer;
