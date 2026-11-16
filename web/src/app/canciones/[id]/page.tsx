import type { Metadata } from "next";
import { SongsView } from "@/components/SongsView";
import { LIBRARY, findLibrarySong } from "@/lib/songs";
import { SongsIntro } from "../SongsIntro";

export function generateStaticParams() {
  return LIBRARY.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/canciones/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: findLibrarySong(id)?.title ?? "Canción" };
}

export default async function SongPage({ params }: PageProps<"/canciones/[id]">) {
  const { id } = await params;
  return <><SongsIntro /><SongsView songId={id} /></>;
}
