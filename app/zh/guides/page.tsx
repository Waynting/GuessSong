import { GuidesIndex, guidesIndexMetadata } from "@/app/guides/guides-index";

export const metadata = guidesIndexMetadata("zh");

export default function GuidesIndexPage() {
  return <GuidesIndex locale="zh" />;
}
