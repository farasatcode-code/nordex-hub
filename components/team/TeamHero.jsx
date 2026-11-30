import PageHero from "@/components/PageHero";

const TEAM_HERO_ICONS = [
  "fas fa-users-cog",
  "fas fa-code",
  "fas fa-landmark",
  "fas fa-bullhorn",
];

export default function TeamHero() {
  return (
    <PageHero
      title="Meet the Leadership Behind Nordex Hub"
      subtitle="Combining technical engineering, administrative governance, strategic execution, and digital media to drive our vision forward."
      icons={TEAM_HERO_ICONS}
    />
  );
}
