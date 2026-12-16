import type { Metadata } from "next";
import { MyLibraryClient } from "@/components/account/MyLibraryClient";

export const metadata: Metadata = {
  title: "My Library",
  description: "Articles you’ve saved, available on every device when signed in.",
};

export default function MyLibraryPage() {
  return <MyLibraryClient />;
}
