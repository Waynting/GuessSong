import { GuidesIndex, guidesIndexMetadata } from "@/app/guides/guides-index";

export const metadata = guidesIndexMetadata("en");

export default function GuidesIndexPage() {
  return <GuidesIndex locale="en" />;
}
