import Pasture from "@/components/Pasture"
import { PublicEntry } from "@/components/PublicEntry"
import { publicTarget } from "@/lib/public-herd"

export default async function PublicPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { by = "author", q, edit } = await searchParams
  const target = typeof by === "string" && typeof q === "string" && publicTarget(by, q)
  if (target && edit !== "1") {
    return <Pasture key={`${target.by}:${target.query}`} defaultScope={target.query} publicTarget={target} tokenMode={false} releaseEnabled={false} />
  }
  return (
    <main className="landing">
      <div className="card">
        <h1>Pasture</h1>
        <PublicEntry
          by={by === "org" || by === "repo" ? by : "author"}
          query={typeof q === "string" ? q : ""}
          error={q === undefined || target ? undefined : by === "repo" ? "Enter up to 5 valid owner/repo names (160 characters total)." : "Enter a valid GitHub account name."}
        />
        <a className="textbtn" href="/">Back to Pasture</a>
      </div>
    </main>
  )
}
