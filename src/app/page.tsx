import { redirect } from "next/navigation"
import { auth, signIn } from "@/auth"
import { PublicEntry } from "@/components/PublicEntry"
import styles from "@/components/PublicEntry.module.css"
import { authConfigured, tokenMode } from "@/lib/token"

export const dynamic = "force-dynamic"

export default async function Home() {
  if (tokenMode()) redirect("/pasture")
  const configured = authConfigured()
  if (configured) {
    const session = await auth()
    if (session) redirect("/pasture")
  }
  return (
    <main className="landing">
      <div className="card">
        <h1 className={styles.title}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/cow-side.png" alt="" />
          Pasture
        </h1>
        <p>Every pull request is a cow. Watch the herd move from pen to pen as PRs get reviewed and merged.</p>
        <PublicEntry />
        {configured ? (
          <form
            className={styles.private}
            action={async () => {
              "use server"
              await signIn("github", { redirectTo: "/pasture" })
            }}
          >
            <div>
              <strong>Optional sign-in for private PRs.</strong> Signing in grants broad read and write access to public and
              private repositories through GitHub’s <code>repo</code> scope. Pasture uses <code>read:org</code> to list your organizations.
            </div>
            <button type="submit">
              <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
              </svg>
              Sign in with GitHub
            </button>
          </form>
        ) : (
          <div className={styles.private}>Private sign-in is unavailable on this deployment.</div>
        )}
      </div>
    </main>
  )
}
