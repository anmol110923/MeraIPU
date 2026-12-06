import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — meraipu",
  description: "How meraipu handles your information.",
};

const sections = [
  {
    title: "Information we collect",
    body: [
      "meraipu does not require an account, and we do not ask for your name, email or any other personal details to use the site.",
      "Like most websites, we automatically receive basic technical information when you visit, such as your browser type, device, approximate location, pages viewed and time spent on them.",
    ],
  },
  {
    title: "Analytics",
    body: [
      "We use Google Analytics to understand how students use meraipu so we can improve it. Google Analytics uses cookies to collect usage data that is reported to us in aggregate. You can opt out using the Google Analytics Opt-out Browser Add-on.",
    ],
  },
  {
    title: "Advertising",
    body: [
      "meraipu shows ads through Google AdSense to keep the site free. Google and its partners use cookies to serve ads based on your visits to this and other websites.",
      "You can turn off personalised advertising at any time in Google's Ads Settings (adssettings.google.com), or opt out of third-party vendor cookies at aboutads.info.",
    ],
  },
  {
    title: "Cookies",
    body: [
      "Cookies are small files stored in your browser. Besides the analytics and advertising cookies above, we store your light or dark theme preference locally. You can block or delete cookies in your browser settings; the site will still work.",
    ],
  },
  {
    title: "Third-party links",
    body: [
      "Study materials may open on external services such as Google Drive and YouTube, and the site links to other meraipu tools. Those services have their own privacy policies, which we encourage you to read.",
    ],
  },
  {
    title: "Children's privacy",
    body: [
      "meraipu is intended for university students. We do not knowingly collect personal information from children under 13.",
    ],
  },
  {
    title: "Changes to this policy",
    body: [
      "We may update this policy from time to time. Changes take effect when they are posted on this page, with the date below updated.",
    ],
  },
];

export default function Privacy() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="pt-32 pb-12 px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="font-display text-5xl md:text-6xl font-bold mb-6">Privacy Policy</h1>
          <p className="text-muted-foreground">Last updated: December 6, 2026</p>
        </div>
      </section>

      <section className="pb-24 px-4 md:px-8">
        <div className="max-w-4xl mx-auto space-y-10">
          {sections.map(({ title, body }) => (
            <div key={title}>
              <h2 className="text-2xl font-bold mb-4">{title}</h2>
              <div className="space-y-3 text-lg text-muted-foreground leading-relaxed">
                {body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
          ))}

          <div>
            <h2 className="text-2xl font-bold mb-4">Contact</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Questions about this policy? Reach out at{" "}
              <a
                href="https://anmol.meraipu.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                anmol.meraipu.in
              </a>{" "}
              or visit our{" "}
              <a href="/contact" className="text-primary hover:underline">
                Contact page
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
