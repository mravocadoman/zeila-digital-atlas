import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { usePageMeta } from "@/i18n/lang";
import { getArticles } from "@/lib/blog";
import { QUESTIONS, routeFor, type SpendBand } from "@/lib/apply-core";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import NewsletterSignup from "@/components/NewsletterSignup";
import { SectionHeader } from "@/components/system";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { postForm } from "@/lib/api";

// One application for consulting (Founder OS: all roads lead to one application). Spend is asked first and routes:
// under €10K to free resources, €10K to €20K to the first automation, €20K+ to a fit call. `?from=` tags where they came from.
const Apply = () => {
  usePageMeta(
    "Apply | Rihards Zeila",
    "Apply to work with Rihards Zeila: AI set up to do your repetitive marketing work, and your team trained to run it. Ten short questions, a reply within one working day.",
  );
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const [params] = useSearchParams();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [hp, setHp] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const spend = answers.spend as SpendBand | undefined;
  const route = spend ? routeFor(spend) : null;
  const guides = useMemo(() => getArticles().slice(0, 3), []);
  const set = (id: string, value: string) => setAnswers((a) => ({ ...a, [id]: value }));

  const missing = QUESTIONS.filter((q) => !q.optional && !answers[q.id]?.trim()).map((q) => q.id);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (missing.length) {
      setStatus("error");
      return;
    }
    setStatus("sending");
    const res = await postForm("apply", { ...answers, source: (params.get("from") ?? "").slice(0, 40), hp });
    setStatus(res.ok ? "done" : "error");
  };

  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="container pt-[128px] md:pt-[168px]">
        <SectionHeader
          page
          kicker="Work with me"
          title="Apply"
          lead="Ten short questions. I read every application myself and reply within one working day."
        />
        <div className="max-w-[640px] mx-auto mt-14 flex flex-col gap-8">

          {status === "done" ? (
            <div role="status" className="panel p-6 lg:p-8">
              <p className="text-2xl font-bold text-white mb-2">Thanks, it's in.</p>
              <p className="text-foreground">
                I read every application myself and reply within one working day, with a few times for a call.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="flex flex-col gap-6">
              <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", overflow: "hidden" }}>
                <label htmlFor="apply-hp">Leave this field empty</label>
                <input id="apply-hp" type="text" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
              </div>

              {QUESTIONS.filter((q) => q.id === "spend" || route === "audit" || route === "call").map((q) => (
                <div key={q.id}>
                  <label htmlFor={`apply-${q.id}`} className="block mb-2 text-[15px] font-medium text-white">
                    {q.label} {q.optional && <span className="text-muted-foreground font-normal">(optional)</span>}
                  </label>
                  {q.kind === "select" ? (
                    <Select value={answers[q.id] ?? ""} onValueChange={(v) => set(q.id, v)}>
                      <SelectTrigger id={`apply-${q.id}`} className="bg-background text-[15px]" autoFocus={q.id === "spend"}>
                        <SelectValue placeholder="Choose one" />
                      </SelectTrigger>
                      <SelectContent>
                        {q.options?.map((o) => (
                          <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : q.kind === "long" ? (
                    <Textarea id={`apply-${q.id}`} value={answers[q.id] ?? ""} onChange={(e) => set(q.id, e.target.value)} className="bg-background text-[15px] min-h-[110px]" />
                  ) : (
                    <Input
                      id={`apply-${q.id}`}
                      type={q.kind === "email" ? "email" : "text"}
                      autoComplete={q.id === "email" ? "email" : q.id === "name" ? "name" : q.id === "company" ? "organization" : q.id === "website" ? "url" : "off"}
                      value={answers[q.id] ?? ""}
                      onChange={(e) => set(q.id, e.target.value)}
                      className="bg-background text-[15px]"
                    />
                  )}
                </div>
              ))}

              {route === "audit" && (
                <p className="text-foreground border-l-2 border-brand-cyan pl-4">
                  At €10K to €20K a month, automating one job in a week is usually the right first step. Apply and we
                  will look at whether that or the full AI marketing team fits.
                </p>
              )}

              {(route === "audit" || route === "call") && (
                <>
                  {status === "error" && (
                    <p role="alert" className="text-sm text-destructive">
                      {missing.length ? "Please answer every question; only the website is optional." : "That didn't go through. Try again, or use the contact form."}
                    </p>
                  )}
                  <button type="submit" disabled={status === "sending"} className="btn-primary">
                    {status === "sending" ? "Sending..." : "Send application"}
                  </button>
                </>
              )}
            </form>
          )}
            {route === "resources" && (
                <div className="panel p-6 lg:p-8 flex flex-col gap-6">
                  <div>
                    <h2 className="text-2xl mb-2">At this budget, start with the free guides</h2>
                    <p className="text-foreground leading-relaxed">
                      A full AI marketing team is built for teams spending €20K or more a month on ads, so it would cost
                      you more than it saves. These guides show how to set up your first automation yourself. If you would
                      rather have one built for you, a single automation in a week is the smaller step.
                    </p>
                  </div>
                  <ul className="flex flex-col gap-2">
                    {guides.map((a) => (
                      <li key={a.slug}>
                        <Link to={`/blog/${a.slug}`} className="text-link">{a.title}</Link>
                      </li>
                    ))}
                  </ul>
                  <Link to="/#contact" className="more self-start">→ Ask about a first automation</Link>
                  <NewsletterSignup source="apply-under-10k" compact />
                </div>
              )}

        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Apply;
