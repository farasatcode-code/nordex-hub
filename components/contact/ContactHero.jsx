import PageHero from "@/components/PageHero";

const CONTACT_HERO_ICONS = [
  "fas fa-envelope",
  "fas fa-phone-alt",
  "fas fa-map-marker-alt",
  "fas fa-comments",
];

export default function ContactHero() {
  return (
    <PageHero
      title="Let's Build Something Together"
      subtitle="Have a project or a question? Reach out and our team will get back to you shortly."
      icons={CONTACT_HERO_ICONS}
    />
  );
}
