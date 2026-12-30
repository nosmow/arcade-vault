import { AboutHero } from "@/components/about/about-hero";
import { Contact } from "@/components/about/contact";
import { Divider } from "@/components/about/divider";

export default function AboutPage() {
  return (
    <div className="about fade-in">
      <AboutHero />
      <Divider />
      <Contact />
    </div>
  );
}
