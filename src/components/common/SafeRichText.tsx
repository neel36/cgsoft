import { parseSafeRichBlocks } from "@/lib/security/sanitize";

export function SafeRichText({ content }: { content: string }) {
  const blocks = parseSafeRichBlocks(content);

  return (
    <div className="space-y-4 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-200">
      {blocks.map((block, idx) => {
        if (block.type === "h2") {
          return (
            <h2
              key={idx}
              className="pt-3 text-xl font-bold text-[#111827] dark:text-[#F8FAFC]"
            >
              {block.text}
            </h2>
          );
        }
        if (block.type === "h3") {
          return (
            <h3
              key={idx}
              className="pt-2 text-lg font-bold text-[#111827] dark:text-[#F8FAFC]"
            >
              {block.text}
            </h3>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={idx} className="list-disc pl-6 space-y-1.5">
              {block.items?.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          );
        }
        if (block.type === "ol") {
          return (
            <ol key={idx} className="list-decimal pl-6 space-y-1.5">
              {block.items?.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ol>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-line">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
