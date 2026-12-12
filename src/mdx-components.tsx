import type { MDXComponents } from "mdx/types";
import { ArchitectureDiagram } from "@/components/case-study/ArchitectureDiagram";
import { Gallery } from "@/components/case-study/Gallery";

/** Global MDX styling. Project-specific components (Role, Stack, Links) are injected by the page. */
const components: MDXComponents = {
  h2: (props) => <h2 className="mt-14 mb-4 text-[clamp(24px,3vw,32px)] font-bold leading-tight" {...props} />,
  h3: (props) => <h3 className="mt-8 mb-3 text-[21px] font-medium" {...props} />,
  p: (props) => <p className="my-4 text-body" {...props} />,
  ul: (props) => <ul className="my-4 list-disc space-y-2 pl-6 text-body marker:text-accent" {...props} />,
  ol: (props) => <ol className="my-4 list-decimal space-y-2 pl-6 text-body marker:text-accent" {...props} />,
  a: (props) => <a className="text-accent underline underline-offset-4" {...props} />,
  strong: (props) => <strong className="font-medium text-ink" {...props} />,
  code: (props) => <code className="rounded bg-card px-1.5 py-0.5 font-mono text-[0.9em] text-cyan-light" {...props} />,
  blockquote: (props) => <blockquote className="my-6 border-l-2 border-accent pl-4 text-body italic" {...props} />,
  ArchitectureDiagram,
  Gallery,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
