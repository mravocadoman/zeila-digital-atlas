import signature from "@/assets/logo-signature.svg";
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

/* Homepage anchors first, then the pages. From any other page an anchor routes home first. */
const anchors = [
  { label: "Services", id: "engagements" },
  { label: "Proof", id: "case-studies" },
  { label: "Process", id: "process" },
];
const pages = [
  { label: "AI drama ads", to: "/drama-ads" },
  { label: "Build log", to: "/builds" },
  { label: "Blog", to: "/blog" },
  { label: "About", to: "/about" },
];

const Navigation = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const onHome = location.pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsVisible(!(y > lastScrollY && y > 100));
      setLastScrollY(y);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const go = (id: string) => {
    setMenuOpen(false);
    if (onHome) {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate(`/#${id}`);
    }
  };

  const link = "text-[13px] text-foreground hover:text-white transition-colors";

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm transition-transform duration-300 ${
        isVisible ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="container">
        <div className="flex items-center justify-between h-[72px]">
          <Link to="/" aria-label="Rihards Zeila, home">
            <img src={signature} alt="" width={184} height={40} className="h-10 w-auto" />
          </Link>

          <div className="hidden lg:flex items-center gap-7">
            {anchors.map((a) => (
              <button key={a.id} onClick={() => go(a.id)} className={link}>
                {a.label}
              </button>
            ))}
            {pages.map((p) => (
              <Link key={p.to} to={p.to} className={link}>
                {p.label}
              </Link>
            ))}
            <button
              onClick={() => go("contact")}
              className="text-[13px] text-white border border-white rounded px-4 py-2 hover:bg-white hover:text-background transition-colors"
            >
              Book a call
            </button>
          </div>

          <button
            className="lg:hidden text-white p-2 -mr-2"
            aria-label="Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
              />
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div className="lg:hidden pb-5 flex flex-col border-t border-border pt-2">
            {anchors.map((a) => (
              <button key={a.id} onClick={() => go(a.id)} className="text-left py-2.5 text-foreground hover:text-white">
                {a.label}
              </button>
            ))}
            {pages.map((p) => (
              <Link key={p.to} to={p.to} onClick={() => setMenuOpen(false)} className="py-2.5 text-foreground hover:text-white">
                {p.label}
              </Link>
            ))}
            <button onClick={() => go("contact")} className="btn-secondary mt-3">
              Book a call
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
