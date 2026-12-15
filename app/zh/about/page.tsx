import { AboutPage, aboutMetadata } from "@/app/about/about-page";

export const metadata = aboutMetadata("zh");

export default function Page() {
  return <AboutPage locale="zh" />;
}
