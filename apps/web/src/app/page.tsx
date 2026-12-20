import { Hero } from "@/components/hero/Hero";
import { Problem } from "@/components/sections/Problem";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Features } from "@/components/sections/Features";
import { Plans } from "@/components/sections/Plans";
import { Waitlist } from "@/components/sections/Waitlist";
import { Thread } from "@/components/ui/Thread";
import type { Metadata } from "next";
import { JsonLd } from "@/lib/jsonld";
import { site } from "@/config/site.config";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const structuredData = [
  { "@context": "https://schema.org", "@type": "Organization", name: site.name, url: site.url, logo: `${site.url}/apple-icon.png` },
  { "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url },
  { "@context": "https://schema.org", "@type": "SoftwareApplication", name: site.name, applicationCategory: "EducationalApplication", operatingSystem: "Android", url: site.url,
    description: "A calm study app for college students: capture plans in class, get them back at your desk, and block distractions only while you study." },
];

// Focused 7-part landing page: Hero, Problem, How Stilldesk Works, Key Features, Free vs Pro (+ analytics preview), Waitlist, and Footer (in layout).
export default function Home() {
  return (
    <>
      <JsonLd data={structuredData} />
      <Hero />
      <Problem />
      <Thread height="12vh" />
      <HowItWorks />
      <Features />
      <Plans />
      <Waitlist />
    </>
  );
}
