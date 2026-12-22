"use client";

import { useState, type FormEvent } from "react";
import { Database, Image as ImageIcon, Download, Lock } from "lucide-react";
import { Button, Dialog, Input, useToast } from "@/components/ui";
import { State } from "@/components/states";
import { requestBackupDownloadAction } from "@/app/actions/backups";
import type { BackupFile, BackupList } from "@/lib/server/backups";

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

function formatDay(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
}

export function BackupsClient({ initialData }: { initialData: BackupList }) {
  const { showToast } = useToast();
  const [target, setTarget] = useState<BackupFile | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!initialData.available) {
    return (
      <State title="Backup folder not connected" tone="error">
        <p>The server&apos;s backup folder is not available to the dashboard. Backups are still being made on the server every night.</p>
      </State>
    );
  }

  if (initialData.days.length === 0) {
    return (
      <State title="No backups yet">
        <p>The first automatic backup appears here after 3:00 AM.</p>
      </State>
    );
  }

  const close = () => {
    setTarget(null);
    setPassword("");
    setError("");
    setBusy(false);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!target || !password) return;
    setBusy(true);
    setError("");
    const res = await requestBackupDownloadAction(target.name, password);
    if (!res.ok) {
      const field = res.error.fieldErrors?.password;
      setError((Array.isArray(field) ? field[0] : field) || res.error.message);
      setBusy(false);
      return;
    }
    const a = document.createElement("a");
    a.href = res.data.url;
    a.download = target.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast({ type: "success", title: "Download started", message: target.name });
    close();
  };

  return (
    <>
      <section className="card" style={{ padding: 16, marginBottom: 16 }}>
        <p style={{ margin: 0 }}>
          A new backup is made automatically every night at 3:00 AM and kept for 7 days.
          The <strong>Database</strong> file holds all cars, pages, settings and messages; the <strong>Photos</strong> file holds every uploaded image.
          For safety you must enter your password again before each download.
        </p>
      </section>

      <div style={{ display: "grid", gap: 12 }}>
        {initialData.days.map((day, i) => (
          <section key={day.date} className="card" style={{ padding: 16 }}>
            <h2 style={{ fontSize: 16, margin: "0 0 12px" }}>
              {formatDay(day.date)}
              {i === 0 ? <span className="muted" style={{ fontWeight: 400, marginLeft: 8 }}>(latest)</span> : null}
            </h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              {day.files.map((file) => (
                <div
                  key={file.name}
                  style={{ display: "flex", alignItems: "center", gap: 12, border: "1px solid var(--border, #ddd)", borderRadius: 8, padding: "10px 12px", minWidth: 280 }}
                >
                  {file.kind === "database" ? <Database size={20} /> : <ImageIcon size={20} />}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{file.kind === "database" ? "Database" : "Photos"}</div>
                    <div className="muted" style={{ fontSize: 12 }}>{formatSize(file.size)} · {file.name}</div>
                  </div>
                  <Button size="sm" variant="secondary" leftIcon={<Download size={16} />} onClick={() => setTarget(file)}>
                    Download
                  </Button>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <Dialog
        open={!!target}
        onClose={close}
        title="Confirm your password"
        description={target ? `To download ${target.name}, enter your dashboard password again.` : undefined}
        maxWidth="sm"
      >
        <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
          <Input
            type="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftAddon={<Lock size={16} />}
            isError={!!error}
            autoFocus
          />
          {error ? <p role="alert" style={{ color: "var(--danger, #c0392b)", margin: 0 }}>{error}</p> : null}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <Button type="button" variant="ghost" onClick={close}>Cancel</Button>
            <Button type="submit" isLoading={busy} disabled={!password} leftIcon={<Download size={16} />}>Download</Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
