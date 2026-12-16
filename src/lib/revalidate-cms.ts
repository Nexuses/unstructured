import { revalidatePath } from "next/cache";

export function revalidateCms() {
  revalidatePath("/", "layout");
  revalidatePath("/articles/[slug]", "page");
  revalidatePath("/newsletter/[slug]", "page");
  revalidatePath("/preview/[token]", "page");
}
