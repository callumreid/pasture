"use client"

import { useId, useState } from "react"
import styles from "./PublicEntry.module.css"

type Scope = "author" | "repo" | "org"

const prompts = {
  author: "GitHub username",
  repo: "owner/repo",
  org: "GitHub organization",
}

export function PublicEntry({ by = "author", query = "", error }: { by?: Scope; query?: string; error?: string }) {
  const [scope, setScope] = useState(by)
  const hintId = useId()
  const errorId = useId()
  const description = [scope === "repo" && hintId, error && errorId].filter(Boolean).join(" ")

  return (
    <form action="/public" method="get" className={styles.entry} aria-label="Public pull requests">
      <div className={styles.heading}>
        <h2>Public pull requests</h2>
        <span>No sign-in needed</span>
      </div>
      <div className={styles.fields}>
        <select
          className="select"
          name="by"
          aria-label="Find pull requests by"
          value={scope}
          onChange={(event) => setScope(event.target.value as Scope)}
        >
          <option value="author">Author</option>
          <option value="repo">Repositories</option>
          <option value="org">Organization</option>
        </select>
        <input
          name="q"
          aria-label={prompts[scope]}
          placeholder={prompts[scope]}
          aria-describedby={description || undefined}
          defaultValue={query}
          maxLength={768}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
        />
      </div>
      {scope === "repo" && (
        <div id={hintId} className={styles.hint}>
          Separate up to 5 repositories with commas or spaces, like <code>octocat/hello, octocat/world</code>.
          Use up to 160 characters including commas.
        </div>
      )}
      {error && (
        <div role="alert" id={errorId} className={styles.error}>
          {error}
        </div>
      )}
      <button type="submit">
        Open public pasture <span aria-hidden="true">→</span>
      </button>
    </form>
  )
}
