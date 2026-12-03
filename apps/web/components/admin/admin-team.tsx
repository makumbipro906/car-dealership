"use client"

import { useState, type FormEvent } from "react"
import {
  AlertTriangle,
  BadgeCheck,
  LoaderCircle,
  ShieldCheck,
  Trash2,
  UserPlus,
} from "lucide-react"
import {
  formatRoleLabel,
  type AdminTeamData,
  type StaffRole,
} from "./admin-types"
import { dealership } from "@/lib/dealership"
import { readAdminResponse } from "./admin-response"

const fieldClass =
  "mt-1.5 min-h-11 w-full rounded-xl border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-none focus:border-[#9e579e] focus:ring-2 focus:ring-[#c98bc9]/30"

export function AdminTeam({
  team,
  loading,
  onRefresh,
  onNotify,
}: {
  team: AdminTeamData | null
  loading: boolean
  onRefresh: () => Promise<void>
  onNotify: (message: string) => void
}) {
  const [email, setEmail] = useState("")
  const [fullName, setFullName] = useState("")
  const [role, setRole] = useState<"admin" | "sales" | "workshop">("sales")
  const [submitting, setSubmitting] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)

  async function addAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    try {
      const response = await fetch("/api/admin/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, fullName, role }),
      })
      const payload = await readAdminResponse<{
        updated?: boolean
      }>(response)
      onNotify(
        payload.updated
          ? "Existing team account updated and reactivated."
          : "Admin/staff account added."
      )
      setEmail("")
      setFullName("")
      setRole("sales")
      await onRefresh()
    } catch (error) {
      onNotify(
        error instanceof Error
          ? error.message
          : "Team account could not be saved."
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function updateAccount(
    id: number,
    patch: { role?: StaffRole; isActive?: boolean },
    successMessage: string
  ) {
    setBusyId(id)
    try {
      const response = await fetch("/api/admin/accounts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      })
      await readAdminResponse(response)
      onNotify(successMessage)
      await onRefresh()
    } catch (error) {
      onNotify(
        error instanceof Error ? error.message : "Account could not be updated."
      )
    } finally {
      setBusyId(null)
    }
  }

  async function deleteAccount(id: number, targetEmail: string) {
    if (
      !window.confirm(`Remove ${targetEmail} from the Orchid Motors team list?`)
    )
      return
    setBusyId(id)
    try {
      const response = await fetch("/api/admin/accounts", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })
      await readAdminResponse(response)
      onNotify("Team account removed.")
      await onRefresh()
    } catch (error) {
      onNotify(
        error instanceof Error ? error.message : "Account could not be removed."
      )
    } finally {
      setBusyId(null)
    }
  }

  if (loading && !team) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-[#e5dce8] bg-white p-6 text-sm text-[#716977]">
        <LoaderCircle size={16} className="animate-spin text-[#824882]" />
        Loading team access settings…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {team && (
        <section className="rounded-2xl border border-[#e5dce8] bg-[#171219] p-6 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold tracking-[0.18em] text-[#dbaedb] uppercase">
                Active admin session
              </p>
              <h2 className="mt-1 font-serif text-2xl">
                {team.currentAccess.fullName || team.currentAccess.email}
              </h2>
              <p className="mt-1 text-xs text-white/70">
                {team.currentAccess.email} · Authenticated via Supabase Auth (
                {team.currentAccess.source === "env"
                  ? "Environment allowlist"
                  : "Database role"}
                )
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#c98bc9] px-4 py-2 text-xs font-bold text-[#171219]">
              <BadgeCheck size={15} />
              {formatRoleLabel(team.currentAccess.role)}
            </span>
          </div>
          <p className="mt-4 border-t border-white/10 pt-4 text-xs leading-6 text-white/70">
            Management mailbox:{" "}
            <a
              className="font-bold text-white underline decoration-[#dbaedb] underline-offset-4"
              href={`mailto:${dealership.adminEmail}`}
            >
              {dealership.adminEmail}
            </a>
            <span className="mt-1 block text-white/55">
              Kept separate from the public customer inboxes (
              {dealership.salesEmail}, {dealership.serviceEmail},{" "}
              {dealership.financeEmail}).
            </span>
          </p>
        </section>
      )}

      {team && !team.tableAvailable && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">Database team table pending migration</p>
            <p className="mt-1 leading-6">
              Your administrator allowlist (<code>DEALERSHIP_ADMIN_EMAILS</code>
              ) is active. Staff allowlist emails receive Sales Desk access. To
              add and manage extra admin or sales accounts directly from this
              dashboard, run{" "}
              <code className="rounded bg-white px-1.5 py-0.5 text-xs">
                npm run db:migrate:deploy
              </code>{" "}
              in{" "}
              <code className="rounded bg-white px-1.5 py-0.5 text-xs">
                my-app
              </code>
              .
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-2xl border border-[#e5dce8] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-xl bg-[#f4eaf4] text-[#824882]">
              <UserPlus size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-serif text-2xl text-[#171219]">
                Grant admin or staff access
              </h2>
              <p className="text-xs text-[#716977]">
                User must sign in with a verified Supabase Auth account matching
                this email.
              </p>
            </div>
          </div>

          {team?.canManageTeam ? (
            <form onSubmit={addAccount} className="mt-5 space-y-4">
              <label className="block text-xs font-bold text-[#625b67]">
                Verified account email *
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.currentTarget.value)}
                  placeholder="manager@orchidmotors.ug"
                  className={fieldClass}
                />
              </label>
              <label className="block text-xs font-bold text-[#625b67]">
                Full name (optional)
                <input
                  maxLength={120}
                  value={fullName}
                  onChange={(event) => setFullName(event.currentTarget.value)}
                  placeholder="e.g. Sarah Namukasa"
                  className={fieldClass}
                />
              </label>
              <label className="block text-xs font-bold text-[#625b67]">
                Role
                <select
                  value={role}
                  onChange={(event) =>
                    setRole(
                      event.currentTarget.value as
                        "admin" | "sales" | "workshop"
                    )
                  }
                  className={fieldClass}
                >
                  <option value="admin">
                    Admin (full workspace + team management)
                  </option>
                  <option value="sales">
                    Sales Desk (inventory, viewings, sell/trade)
                  </option>
                  <option value="workshop">
                    Workshop (inspections &amp; viewings)
                  </option>
                </select>
              </label>
              <button
                type="submit"
                disabled={submitting || !team.tableAvailable}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#824882] px-6 text-sm font-bold text-white transition hover:bg-[#6f3a70] disabled:opacity-50"
              >
                {submitting ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <UserPlus size={16} />
                )}
                Save team account
              </button>
            </form>
          ) : (
            <p className="mt-4 rounded-xl bg-[#fbf9fc] p-4 text-sm text-[#716977]">
              Only accounts with the <strong>Admin</strong> or{" "}
              <strong>Super Admin</strong> role can add or modify team access.
            </p>
          )}
        </section>

        <section className="space-y-4">
          <div className="rounded-2xl border border-[#e5dce8] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid size-10 place-items-center rounded-xl bg-[#f4eaf4] text-[#824882]">
                <ShieldCheck size={18} aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-serif text-2xl text-[#171219]">
                  Environment allowlist
                </h2>
                <p className="text-xs text-[#716977]">
                  Configured via server-only environment variables in{" "}
                  <code>apps/web/.env.local</code>
                </p>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              {(team?.envAccounts ?? []).length > 0 ? (
                team!.envAccounts.map((item) => (
                  <div
                    key={`${item.source}-${item.email}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#eee7f0] bg-[#fbf9fc] px-3.5 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#171219]">
                        {item.email}
                      </p>
                      <p className="text-[11px] text-[#716977]">
                        {item.source}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#171219] px-3 py-1 text-[11px] font-bold text-[#dbaedb]">
                      {formatRoleLabel(item.role)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#716977]">
                  No environment allowlist emails configured.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#e5dce8] bg-white p-5 sm:p-6">
            <h2 className="font-serif text-2xl text-[#171219]">
              Database team accounts{" "}
              <span className="text-base text-[#716977]">
                ({team?.accounts.length ?? 0})
              </span>
            </h2>
            <div className="mt-4 space-y-3">
              {(team?.accounts ?? []).length > 0 ? (
                team!.accounts.map((account) => (
                  <div
                    key={account.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#eee7f0] p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-bold text-[#171219]">
                          {account.full_name || account.email}
                        </p>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            account.is_active
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-rose-50 text-rose-800"
                          }`}
                        >
                          {account.is_active ? "Active" : "Suspended"}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[#716977]">
                        {account.email}
                      </p>
                    </div>

                    {team?.canManageTeam && (
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Role for ${account.email}`}
                          disabled={busyId === account.id}
                          value={account.role}
                          onChange={(event) =>
                            void updateAccount(
                              account.id,
                              { role: event.currentTarget.value as StaffRole },
                              `Updated role for ${account.email}.`
                            )
                          }
                          className="min-h-8 rounded-full border border-[#ded5e1] bg-white px-3 text-xs font-bold text-[#171219]"
                        >
                          <option value="admin">Admin</option>
                          <option value="sales">Sales Desk</option>
                          <option value="workshop">Workshop</option>
                        </select>
                        <button
                          type="button"
                          disabled={busyId === account.id}
                          onClick={() =>
                            void updateAccount(
                              account.id,
                              { isActive: account.is_active !== 1 },
                              account.is_active
                                ? "Account suspended."
                                : "Account reactivated."
                            )
                          }
                          className="min-h-8 rounded-full border border-[#ded5e1] px-3 text-xs font-bold text-[#625b67] hover:border-[#171219] hover:text-[#171219]"
                        >
                          {account.is_active ? "Suspend" : "Activate"}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === account.id}
                          title="Remove team account"
                          onClick={() =>
                            void deleteAccount(account.id, account.email)
                          }
                          className="grid size-8 place-items-center rounded-full border border-[#ded5e1] text-[#716977] hover:border-rose-300 hover:text-rose-700"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#716977]">
                  No database-managed team accounts yet.
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
