import { readFileSync } from "node:fs";
import { join } from "node:path";

export const metadata = { title: "The brief" };
export default function Page() {
  const text = readFileSync(join(process.cwd(), "docs", "MASTER_PROMPT.md"), "utf8");
  return (
    <div className="wrap py-10">
      <h1>The brief</h1>
      <p className="mt-3 max-w-[70ch]">This is the whole message this project was built from, word for word, read from <code>docs/MASTER_PROMPT.md</code>.</p>
      <pre className="panel mt-6 whitespace-pre-wrap break-words p-4 font-sans text-[.95rem] leading-relaxed">{text}</pre>
    </div>
  );
}
