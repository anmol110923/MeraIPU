import type { Metadata } from "next";
import { ArrowUpRight, Instagram, MessageCircle, Youtube, User } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us — meraipu",
  description: "Get in touch with the meraipu team.",
};

const channels = [
  {
    href: "https://anmol.meraipu.in",
    icon: User,
    label: "Reach out directly",
    detail: "anmol.meraipu.in",
    description: "Questions, feedback, collaborations or reporting a problem with a resource.",
  },
  {
    href: "https://chat.whatsapp.com/LwrEPT11JrR5HpujFFOat4?mode=gi_t",
    icon: MessageCircle,
    label: "WhatsApp community",
    detail: "Join the group",
    description: "Updates on new uploads, deadlines and help from fellow GGSIPU students.",
  },
  {
    href: "https://instagram.com/meraipu",
    icon: Instagram,
    label: "Instagram",
    detail: "@meraipu",
    description: "Announcements and quick updates. DMs are open.",
  },
  {
    href: "https://youtube.com/@meraipu",
    icon: Youtube,
    label: "YouTube",
    detail: "@meraipu",
    description: "Video walkthroughs and study resources.",
  },
];

export default function Contact() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="pt-32 pb-12 px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="font-display text-5xl md:text-6xl font-bold mb-6">Contact Us</h1>
          <p className="text-xl text-muted-foreground">
            Found a broken link, want a subject added, or have notes to share? We&apos;d love to hear from you.
          </p>
        </div>
      </section>

      <section className="pb-24 px-4 md:px-8">
        <div className="max-w-4xl mx-auto grid gap-6 md:grid-cols-2">
          {channels.map(({ href, icon: Icon, label, detail, description }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-card p-6 rounded-lg border border-border hover:border-primary transition"
            >
              <div className="flex items-center justify-between mb-4">
                <Icon className="h-6 w-6 text-primary" />
                <ArrowUpRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition" />
              </div>
              <h2 className="text-xl font-semibold mb-1">{label}</h2>
              <p className="text-sm text-primary mb-3">{detail}</p>
              <p className="text-muted-foreground">{description}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
