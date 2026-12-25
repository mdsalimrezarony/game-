import { readFileSync } from "node:fs";
import { join } from "node:path";
import { T } from "@/lib/i18n";

export const metadata = { title: "The brief" };
export default function Page() {
  const text = readFileSync(join(process.cwd(), "docs", "MASTER_PROMPT.md"), "utf8");
  return (
    <div className="wrap py-10">
      <h1><T en="The brief" bn="মূল নির্দেশনা" /></h1>
      <p className="mt-3 max-w-[70ch]"><T en="This is the whole message this project was built from, word for word, read from docs/MASTER_PROMPT.md." bn="এই পুরো বার্তাটি থেকেই প্রকল্পটি বানানো, হুবহু, docs/MASTER_PROMPT.md ফাইল থেকে পড়া।" /></p>
      <pre className="panel mt-6 whitespace-pre-wrap break-words p-4 font-sans text-[.95rem] leading-relaxed">{text}</pre>
    </div>
  );
}
