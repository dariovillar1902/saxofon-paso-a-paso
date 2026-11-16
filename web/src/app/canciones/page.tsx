import type { Metadata } from "next";
import { SongsView } from "@/components/SongsView";
import { SongsIntro } from "./SongsIntro";

export const metadata: Metadata = { title: "Canciones" };

export default function CancionesPage() {
  return <><SongsIntro /><SongsView songId="hot-cross-buns" /></>;
}
