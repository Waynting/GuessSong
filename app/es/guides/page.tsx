import { GuidesIndex, guidesIndexMetadata } from "@/app/guides/guides-index";

export const metadata = guidesIndexMetadata("es");

export default function GuidesIndexPage() {
  return <GuidesIndex locale="es" />;
}
