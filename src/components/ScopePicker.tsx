"use client"

import { useId, useRef, useState } from "react"
import type { Viewer } from "@/lib/pasture/types"
import { parseRepositories, parseRepoScope } from "@/lib/repo-scope"
import styles from "./ScopePicker.module.css"

const choose = "repos:"

export function ScopePicker(props: { value: string; viewer: Viewer | undefined; onChange: (scope: string) => void }) {
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState("")
  const [invalid, setInvalid] = useState(false)
  const selected = parseRepoScope(props.value)
  const options: { value: string; label: string }[] = (props.viewer?.orgs ?? []).map((org) => ({ value: org.login, label: org.name || org.login }))
  options.sort((a, b) => a.label.localeCompare(b.label))
  options.push({ value: "me", label: props.viewer ? `Just @${props.viewer.login}` : "Just my PRs" })
  if (selected) {
    options.unshift({ value: props.value, label: selected.length === 1 ? selected[0] : `${selected.length} repositories` })
  } else if (!options.some((option) => option.value === props.value)) {
    options.unshift({ value: props.value, label: props.value })
  }

  function change(scope: string) {
    if (scope !== choose) return props.onChange(scope)
    setDraft(selected?.join(", ") ?? "")
    setInvalid(false)
    dialog.current?.showModal()
  }

  return (
    <>
      <select
        className="select"
        value={props.value}
        onChange={(event) => change(event.target.value)}
        aria-label="Whose pull requests to show"
        title={selected?.join(", ")}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
        <option value={choose}>{selected ? "Edit repositories…" : "Choose repositories…"}</option>
      </select>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby={id}
        onKeyDown={(event) => {
          if (event.key === "Escape") event.stopPropagation()
        }}
      >
        <form
          method="dialog"
          onSubmit={(event) => {
            const repos = parseRepositories(draft)
            if (!repos) {
              event.preventDefault()
              setInvalid(true)
              return
            }
            props.onChange(`repos:${repos.join(",")}`)
          }}
        >
          <h2 id={id}>Choose repositories</h2>
          <label htmlFor={`${id}-repos`}>Enter up to 5 owner/repo names, separated by commas or spaces.</label>
          <input
            id={`${id}-repos`}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value)
              setInvalid(false)
            }}
            placeholder="octocat/hello, octocat/world"
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            maxLength={768}
            aria-invalid={invalid}
            aria-describedby={invalid ? `${id}-error` : undefined}
            required
          />
          {invalid && (
            <p role="alert" id={`${id}-error`} className={styles.error}>
              Check the owner/repo names. Use up to 5 repositories and 160 characters total, including commas.
            </p>
          )}
          <p>
            This only filters the field. It can’t narrow Pasture’s existing GitHub permissions.{" "}
            <a href="/public">View public PRs without signing in or granting access.</a>
          </p>
          <div className={styles.actions}>
            <button type="button" className="btn" onClick={() => dialog.current?.close()}>
              Cancel
            </button>
            <button type="submit" className="btn primary">
              Show repositories
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}
