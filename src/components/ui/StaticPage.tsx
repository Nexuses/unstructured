import { PageHeader } from "./PageHeader";

export function StaticPage({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <PageHeader title={title} description={description} bordered />
      <div className="wrap pb-20 max-w-[740px] pt-8 font-serif text-[19px] leading-[1.7] text-[var(--ink)] [&_h2]:font-serif [&_h2]:font-bold [&_h2]:text-[28px] [&_h2]:tracking-[-0.02em] [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:leading-tight [&_h3]:font-serif [&_h3]:font-bold [&_h3]:text-[22px] [&_h3]:mt-8 [&_h3]:mb-2 [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:pl-6 [&_ol]:mb-4 [&_ol]:pl-6 [&_li]:mb-2 [&_a]:text-[var(--acc)] [&_a]:underline [&_a]:underline-offset-2 [&_table]:w-full [&_table]:font-sans [&_table]:text-[16px] [&_table]:leading-normal [&_th]:text-left [&_th]:font-semibold [&_th]:border-b [&_th]:border-[var(--line)] [&_th]:py-2 [&_th]:pr-3 [&_td]:border-b [&_td]:border-[var(--line)] [&_td]:py-2 [&_td]:pr-3 [&_td]:align-top">
        {children}
      </div>
    </>
  );
}
