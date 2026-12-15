import { AboutPage, aboutMetadata } from "@/app/about/about-page";

export const metadata = aboutMetadata("en");

export default function Page() {
  return <AboutPage locale="en" />;
}
