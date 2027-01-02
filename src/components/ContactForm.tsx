import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CtaBand, SectionHeader } from "@/components/system";
import { useToast } from "@/hooks/use-toast";
import { postForm } from "@/lib/api";
import { Mail, Phone, MapPin, Linkedin, Instagram, Facebook } from "lucide-react";
import { FaTiktok } from "react-icons/fa";

/** A page with its own offer (/drama-ads, /ad-engine-room) passes `short` (three fields, no side panel), a title, a fixed inquiry type and its own prompts. */
type ContactFormProps = { short?: boolean; title?: string; type?: string; intro?: string; placeholder?: string; field?: string; action?: string };

const ContactForm = ({
  short = false,
  title = "",
  type: fixedType = "",
  intro = "Tell me about the account and where it’s stuck. I reply within two business days.",
  placeholder = "Where does your week go, and what is stuck?",
  field: fieldLabel = "Your product",
  action = "Send me your link",
}: ContactFormProps) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Spam traps. Bots fill every field they find and submit instantly; people
  // leave a field they cannot see empty and take longer than a few seconds.
  const [botField, setBotField] = useState("");
  const mountedAt = useRef(Date.now());
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    type: fixedType,
    message: "",
    source: "",
    spend: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Silently accept and discard: a bot given an error just learns to retry.
    // Reset the trap too — otherwise one trip leaves the form permanently dead
    // for that visitor while still reporting success, which loses real leads.
    const tooFast = Date.now() - mountedAt.current < 3000;
    if (botField || tooFast) {
      toast({
        title: "Message sent",
        description: "Thanks. I'll reply within two business days."
      });
      setFormData({ name: "", email: "", type: fixedType, message: "", source: "", spend: "" });
      setBotField("");
      mountedAt.current = Date.now();
      return;
    }

    // Basic validation
    if (!formData.name || !formData.email || !formData.type || !formData.message) {
      toast({
        title: "Something is missing",
        description: "Please fill in your name, email, what it's about and your message.",
        variant: "destructive"
      });
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast({
        title: "Check your email address",
        description: "It doesn't look complete. Please check it and try again.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await postForm("contact", formData);
      if (!res.ok) throw new Error(res.error);

      toast({
        title: "Message sent",
        description: "Thanks. I'll reply within two business days."
      });

      setFormData({ name: "", email: "", type: fixedType, message: "", source: "", spend: "" });
    } catch (error) {
      console.error("Error sending email:", error);
      toast({
        title: "That didn't go through",
        description: "Please try again, or email me at rihards.zeila@gmail.com.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const label = "block mb-2 text-sm font-medium text-white";
  const field = "bg-background text-[15px]";
  const social = "p-2.5 rounded border border-border text-muted-foreground hover:text-white hover:border-white transition-colors";

  /* The close: the band asks for the call, the form below takes anything else. */
  return (
    <section id="contact" className="container section">
      {short ? (
        <SectionHeader kicker="Next step" title={title} lead={intro} />
      ) : (
        <CtaBand
          kicker="Next step"
          title="Show me one week of your marketing."
          lead="You can keep checking the numbers by hand and find the losing campaign next week. Or one automation can do it every morning from next week, and your team owns it. Thirty minutes. If it would not pay for itself, I say so on the call."
        >
          <Link to="/apply?from=band" className="btn-primary">
            Book a 30-minute call
          </Link>
        </CtaBand>
      )}

      <div className={short ? "mt-12 max-w-[640px] mx-auto" : "mt-14 grid lg:grid-cols-[1fr_1.6fr] gap-7"}>
        {!short && <div className="panel p-6 lg:p-8">
          <h3 className="text-xl mb-6">Get in touch</h3>
          <div className="space-y-4 mb-8 text-[15px]">
            <a href="tel:+37126673384" className="flex items-center gap-3 text-foreground hover:text-white transition-colors">
              <Phone className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
              +371 26673384
            </a>
            <a href="mailto:rihards.zeila@gmail.com" className="flex items-center gap-3 text-foreground hover:text-white transition-colors">
              <Mail className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
              rihards.zeila@gmail.com
            </a>
            <p className="flex items-center gap-3 text-foreground">
              <MapPin className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
              Riga, Latvia (remote in winters)
            </p>
          </div>
          <div className="pt-6 border-t border-border">
            <h4 className="text-sm font-semibold mb-4">Follow me</h4>
            <div className="flex gap-3">
              <a href="https://www.linkedin.com/in/rihards-ze/" target="_blank" rel="noopener noreferrer" className={social} aria-label="LinkedIn profile">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="https://www.instagram.com/rihards.ze/" target="_blank" rel="noopener noreferrer" className={social} aria-label="Instagram profile">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://www.tiktok.com/@rihards.ze" target="_blank" rel="noopener noreferrer" className={social} aria-label="TikTok profile">
                <FaTiktok className="w-4 h-4" />
              </a>
              <a href="https://www.facebook.com/profile.php?id=100000487541249" target="_blank" rel="noopener noreferrer" className={social} aria-label="Facebook profile">
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>}

        <div className="panel p-6 lg:p-8">
          {!short && (
            <>
              <h3 className="text-xl mb-1">Or send a message</h3>
              <p className="text-sm text-muted-foreground mb-6">{intro}</p>
            </>
          )}
            <form onSubmit={handleSubmit} className="space-y-4 lg:space-y-5">
              {/* Honeypot. Positioned off-screen rather than display:none, which
                  bots check for, and kept out of the tab order and the a11y tree. */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: "-9999px",
                  width: "1px",
                  height: "1px",
                  overflow: "hidden"
                }}
              >
                <label htmlFor="rz-hp-field">{"Leave this field empty"}</label>
                <input
                  id="rz-hp-field"
                  name="rz-hp-field"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  data-lpignore="true"
                  data-1p-ignore=""
                  data-form-type="other"
                  value={botField}
                  onChange={(e) => setBotField(e.target.value)}
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className={label}>
                    {"Name"}
                  </label>
                  <Input
                    id="name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={field}
                    placeholder={"Your name"}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email" className={label}>
                    {"Email"}
                  </label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={field}
                    placeholder={"your.email@example.com"}
                    required
                  />
                </div>
              </div>

              {!fixedType && (
                <div>
                  <label htmlFor="type" className={label}>
                    {"What it's about"}
                  </label>
                  <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                    <SelectTrigger className={field} id="type">
                      <SelectValue placeholder={"What are you after?"} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="project">{"Consulting project"}</SelectItem>
                      <SelectItem value="corporate-training">{"Team training / workshop"}</SelectItem>
                      <SelectItem value="speaking">{"Speaking engagement"}</SelectItem>
                      <SelectItem value="other">{"Something else"}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {!short && <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="source" className={label}>
                    Where did you find me? <span className="text-muted-foreground font-normal">(optional)</span>
                  </label>
                  <Select value={formData.source} onValueChange={(value) => setFormData({ ...formData, source: value })}>
                    <SelectTrigger className={field} id="source">
                      <SelectValue placeholder="Choose one" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="linkedin-post">A LinkedIn post</SelectItem>
                      <SelectItem value="linkedin-profile">My LinkedIn profile</SelectItem>
                      <SelectItem value="blog">A blog article</SelectItem>
                      <SelectItem value="newsletter">The newsletter</SelectItem>
                      <SelectItem value="google">Google</SelectItem>
                      <SelectItem value="referral">Someone recommended you</SelectItem>
                      <SelectItem value="other">Somewhere else</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label htmlFor="spend" className={label}>
                    Monthly ad spend <span className="text-muted-foreground font-normal">(optional)</span>
                  </label>
                  <Select value={formData.spend} onValueChange={(value) => setFormData({ ...formData, spend: value })}>
                    <SelectTrigger className={field} id="spend">
                      <SelectValue placeholder="Choose a range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="under-10k">Under €10K</SelectItem>
                      <SelectItem value="10k-20k">€10K to €20K</SelectItem>
                      <SelectItem value="20k-50k">€20K to €50K</SelectItem>
                      <SelectItem value="50k-plus">€50K or more</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>}

              <div>
                <label htmlFor="message" className={label}>
                  {short ? fieldLabel : "Message"}
                </label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className={`${field} min-h-[120px]`}
                  placeholder={placeholder}
                  required
                />
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                {isSubmitting ? "Sending..." : short ? action : "Send message"}
              </button>
              {short && (
                <p className="text-center text-sm text-muted-foreground">
                  I reply within two business days. Or write to{" "}
                  <a className="text-link" href="mailto:rihards.zeila@gmail.com">rihards.zeila@gmail.com</a>.
                </p>
              )}
            </form>
        </div>
      </div>
    </section>
  );
};

export default ContactForm;
