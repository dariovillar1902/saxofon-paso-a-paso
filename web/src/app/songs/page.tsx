import type { Metadata } from "next";
import { SongsView } from "@/components/SongsView";
import { SongsIntro } from "./SongsIntro";

export const metadata: Metadata = { title: "Songs" };

export default function SongsPage() {
  return <><SongsIntro /><SongsView songId="hot-cross-buns" /></>;
}
