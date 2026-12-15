import { AboutPage, aboutMetadata } from "@/app/about/about-page";

export const metadata = aboutMetadata("es");

export default function Page() {
  return <AboutPage locale="es" />;
}
