import { AboutPage, aboutMetadata } from "@/app/about/about-page";

export const metadata = aboutMetadata("pt");

export default function Page() {
  return <AboutPage locale="pt" />;
}
