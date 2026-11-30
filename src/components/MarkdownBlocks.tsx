import { parseMarkdown, type Run } from "@/lib/export/markdown";

const Runs = ({ runs }: { runs: Run[] }) => (
  <>{runs.map((r, i) => (r.bold ? <strong key={i}>{r.text}</strong> : <span key={i}>{r.text}</span>))}</>
);

/** WORD çıktısıyla aynı ayrıştırıcıyı kullanarak Markdown alt kümesini HTML olarak gösterir. */
export function MarkdownBlocks({ markdown }: { markdown: string }) {
  return (
    <div className="flex flex-col gap-3">
      {parseMarkdown(markdown).map((b, i) => {
        switch (b.type) {
          case "heading":
            return (
              <h4 key={i} className="mt-2 font-semibold">
                <Runs runs={b.runs} />
              </h4>
            );
          case "paragraph":
            return (
              <p key={i}>
                <Runs runs={b.runs} />
              </p>
            );
          case "quote":
            return (
              <blockquote key={i} className="border-l-4 border-gray-300 pl-3 italic text-gray-600">
                <Runs runs={b.runs} />
              </blockquote>
            );
          case "list": {
            const Tag = b.ordered ? "ol" : "ul";
            return (
              <Tag key={i} className={`${b.ordered ? "list-decimal" : "list-disc"} pl-6`}>
                {b.items.map((it, k) => (
                  <li key={k}>
                    <Runs runs={it} />
                  </li>
                ))}
              </Tag>
            );
          }
          case "table":
            return (
              <div key={i} className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr>
                      {b.header.map((c, k) => (
                        <th key={k} className="border border-gray-400 bg-blue-50 px-2 py-1 text-left">
                          <Runs runs={c} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, k) => (
                      <tr key={k}>
                        {r.map((c, j) => (
                          <td key={j} className="border border-gray-400 px-2 py-1 align-top">
                            <Runs runs={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}
