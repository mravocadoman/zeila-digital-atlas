import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { SectionHeader } from "@/components/system";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="container pt-[128px] md:pt-[168px] text-center">
        <SectionHeader page kicker="404" title="Page not found" lead="The page you asked for isn't here. It may have moved." />
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">
            Back to the homepage
          </Link>
          <Link to="/blog" className="btn-secondary">
            Read the blog
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
