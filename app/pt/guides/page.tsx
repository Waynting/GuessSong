import { GuidesIndex, guidesIndexMetadata } from "@/app/guides/guides-index";

export const metadata = guidesIndexMetadata("pt");

export default function GuidesIndexPage() {
  return <GuidesIndex locale="pt" />;
}
