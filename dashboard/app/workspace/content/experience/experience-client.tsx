"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { useToast } from "@/components/ui/Toast";
import {
  updateExperienceSectionAction,
  updateExperiencePillarAction,
  createExperiencePillarAction,
} from "@/app/actions/consultation_experience";
import type { ExperienceSectionItem, ExperiencePillarItem } from "@/lib/types";
import {
  Save,
  Layers,
  Upload,
  Image as ImageIcon,
  Video,
  Play,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface ExperienceClientProps {
  initialData: ExperienceSectionItem | null;
  userPermissions?: string[];
}

type ShowroomFormState = {
  id: number | null;
  pillar_number: string;
  badge: string;
  title: string;
  description: string;
  tags: string[];
  youtube_url: string;
  image_url: string;
  imageFile: File | null;
  imagePreview: string | null;
  is_active: boolean;
  dirty: boolean;
};

function extractYoutubeId(rawUrl?: string | null): string | null {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    const host = parsed.hostname.toLowerCase();
    let id = "";
    if (host.includes("youtu.be")) {
      id = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } else if (host.includes("youtube.com") || host.includes("youtube-nocookie.com")) {
      if (parsed.searchParams.get("v")) {
        id = parsed.searchParams.get("v") || "";
      } else {
        const parts = parsed.pathname.split("/").filter(Boolean);
        const markerIdx = parts.findIndex((seg) =>
          ["embed", "shorts", "live", "v"].includes(seg)
        );
        const nextSeg = markerIdx !== -1 ? parts[markerIdx + 1] : undefined;
        if (nextSeg) {
          id = nextSeg;
        }
      }
    }
    return id && /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

function buildInitialShowroomForms(
  rawPillars: ExperiencePillarItem[]
): [ShowroomFormState, ShowroomFormState] {
  const default0 = {
    pillar_number: "01",
    badge: "MAIN FLAGSHIP",
    title: "Kakrail Flagship Showroom",
    description: "18, Shaheed Captain Monsur Ali Soroni, Kakrail, Dhaka",
    fallbackImg: "/assets/dch-night-showroom.webp",
  };
  const default1 = {
    pillar_number: "02",
    badge: "GULSHAN AVENUE",
    title: "Gulshan Avenue Showroom",
    description: "House #07, Road #127, Gulshan Avenue, Dhaka",
    fallbackImg:
      "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=85",
  };

  const makeSlot = (idx: 0 | 1): ShowroomFormState => {
    const p = rawPillars[idx];
    const def = idx === 0 ? default0 : default1;
    return {
      id: p?.id ?? null,
      pillar_number: p?.pillar_number || def.pillar_number,
      badge: p?.badge || def.badge,
      title: p?.title || def.title,
      description: p?.description || def.description,
      tags: Array.isArray(p?.tags) ? [...p.tags] : [],
      youtube_url: p?.youtube_url || "",
      image_url: p?.image_url || p?.image || def.fallbackImg,
      imageFile: null,
      imagePreview: null,
      is_active: p?.is_active ?? true,
      dirty: false,
    };
  };

  return [makeSlot(0), makeSlot(1)];
}

export function ExperienceClient({
  initialData,
  userPermissions = [],
}: ExperienceClientProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const canChange =
    userPermissions.includes("*") ||
    userPermissions.includes("home.change_experiencesection") ||
    userPermissions.includes("home.change_experiencepillar");

  const [sectionData, setSectionData] = useState({
    id: initialData?.id || 1,
    title: initialData?.title || "Inside Our Showrooms",
    is_active: initialData?.is_active ?? true,
  });

  const [showrooms, setShowrooms] = useState<[ShowroomFormState, ShowroomFormState]>(() =>
    buildInitialShowroomForms(initialData?.pillars || [])
  );
  const [savingSection, setSavingSection] = useState(false);
  const [savingIdx, setSavingIdx] = useState<number | null>(null);
  const [savingAll, setSavingAll] = useState(false);
  const [dragActiveIdx, setDragActiveIdx] = useState<number | null>(null);
  const [previewVideoIdx, setPreviewVideoIdx] = useState<number | null>(null);

  const updateSlot = (idx: 0 | 1, patch: Partial<ShowroomFormState>) => {
    setShowrooms((prev) => {
      const next: [ShowroomFormState, ShowroomFormState] = [{ ...prev[0] }, { ...prev[1] }];
      next[idx] = { ...next[idx], ...patch, dirty: patch.dirty ?? true };
      return next;
    });
  };

  const stageImageFile = (idx: 0 | 1, file: File) => {
    if (!file.type.startsWith("image/")) {
      showToast({
        type: "error",
        title: "Invalid File Type",
        message: "Please choose a JPG, PNG, or WEBP image.",
      });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast({
        type: "error",
        title: "File Too Large",
        message: "Maximum image size is 10MB.",
      });
      return;
    }
    const previewUrl = URL.createObjectURL(file);
    updateSlot(idx, { imageFile: file, imagePreview: previewUrl, dirty: true });
  };

  const saveSectionSettings = async (nextTitle: string, nextActive: boolean) => {
    if (!canChange) {
      showToast({
        type: "error",
        title: "Forbidden",
        message: "You lack permission to modify the showrooms section.",
      });
      return;
    }
    setSavingSection(true);
    try {
      const fd = new FormData();
      fd.append("title", nextTitle);
      fd.append("subtitle", "");
      fd.append("video_cta_label", "");
      fd.append("video_target", "");
      fd.append("is_active", nextActive ? "true" : "false");

      const res = await updateExperienceSectionAction(fd);
      if (res.ok) {
        showToast({
          type: "success",
          title: nextActive ? "Showrooms Visible" : "Showrooms Hidden",
          message: nextActive
            ? "Inside Our Showrooms is now visible on the homepage."
            : "Inside Our Showrooms is now hidden from the homepage.",
        });
        router.refresh();
      } else {
        showToast({
          type: "error",
          title: "Save Failed",
          message: res.error.message || "Could not update section settings.",
        });
      }
    } catch (err: unknown) {
      showToast({
        type: "error",
        title: "Unexpected Error",
        message: err instanceof Error ? err.message : "Failed while saving.",
      });
    } finally {
      setSavingSection(false);
    }
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveSectionSettings(sectionData.title, sectionData.is_active);
  };

  const saveSingleShowroom = async (idx: 0 | 1, showSuccessToast = true): Promise<boolean> => {
    if (!canChange) {
      showToast({
        type: "error",
        title: "Forbidden",
        message: "You lack permission to modify showroom cards.",
      });
      return false;
    }

    const form = showrooms[idx];
    const fd = new FormData();
    fd.append("pillar_number", form.pillar_number);
    fd.append("title", form.title.trim() || `Showroom ${form.pillar_number}`);
    fd.append("badge", form.badge);
    fd.append("description", form.description);
    fd.append("youtube_url", form.youtube_url.trim());
    fd.append("tags", JSON.stringify(form.tags || []));
    fd.append("order", String(idx + 1));
    fd.append("is_active", form.is_active ? "true" : "false");

    if (form.imageFile) {
      fd.append("image", form.imageFile);
    }

    let res;
    if (form.id) {
      res = await updateExperiencePillarAction(form.id, fd);
    } else {
      fd.append("section", String(sectionData.id));
      res = await createExperiencePillarAction(fd);
    }

    if (res.ok) {
      const updated = res.data;
      setShowrooms((prev) => {
        const next: [ShowroomFormState, ShowroomFormState] = [{ ...prev[0] }, { ...prev[1] }];
        next[idx] = {
          ...next[idx],
          id: updated.id,
          title: updated.title,
          youtube_url: updated.youtube_url || "",
          image_url: updated.image_url || updated.image || next[idx].image_url,
          imageFile: null,
          imagePreview: null,
          is_active: updated.is_active,
          dirty: false,
        };
        return next;
      });
      if (showSuccessToast) {
        showToast({
          type: "success",
          title: `Showroom ${form.pillar_number} Saved`,
          message: "Photo & YouTube video link updated on the homepage.",
        });
      }
      return true;
    } else {
      showToast({
        type: "error",
        title: `Showroom ${form.pillar_number} Failed`,
        message: res.error.message || "Could not save showroom card.",
      });
      return false;
    }
  };

  const handleSaveOne = async (idx: 0 | 1) => {
    setSavingIdx(idx);
    try {
      const ok = await saveSingleShowroom(idx, true);
      if (ok) router.refresh();
    } finally {
      setSavingIdx(null);
    }
  };

  const handleSaveBoth = async () => {
    setSavingAll(true);
    try {
      const ok1 = await saveSingleShowroom(0, false);
      const ok2 = await saveSingleShowroom(1, false);
      if (ok1 && ok2) {
        showToast({
          type: "success",
          title: "Both Showrooms Saved",
          message: "Both showroom photos and YouTube video links are now live.",
        });
        router.refresh();
      }
    } finally {
      setSavingAll(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px", paddingBottom: "48px" }}>
      {/* 1. Section Heading Bar */}
      <form
        onSubmit={handleSaveSection}
        className="card"
        style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            borderBottom: "1px solid var(--divider)",
            paddingBottom: "12px",
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: "16px",
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: "var(--text-primary)",
              }}
            >
              <Layers size={18} style={{ color: "var(--action-primary)" }} />
              Showroom Section Settings
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--text-secondary)" }}>
              Controls the section heading above the 2 showroom photo cards on the homepage.
            </p>
          </div>

          <Switch
            id="showroom-section-visible"
            checked={sectionData.is_active}
            onChange={(e) => {
              const nextActive = e.target.checked;
              setSectionData({ ...sectionData, is_active: nextActive });
              saveSectionSettings(sectionData.title, nextActive);
            }}
            disabled={!canChange || savingSection}
            label="Show on Homepage"
          />
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            gap: "12px",
          }}
        >
          <div style={{ flex: "1 1 320px" }}>
            <FormField label="Section Title" id="showroom-section-title">
              <Input
                id="showroom-section-title"
                value={sectionData.title}
                onChange={(e) => setSectionData({ ...sectionData, title: e.target.value })}
                placeholder="Inside Our Showrooms"
                required
                disabled={!canChange}
              />
            </FormField>
          </div>
          <div style={{ marginBottom: "12px" }}>
            <Button
              type="submit"
              variant="secondary"
              disabled={!canChange || savingSection}
              isLoading={savingSection}
              leftIcon={<Save size={14} />}
            >
              Save Heading
            </Button>
          </div>
        </div>
      </form>

      {/* 2. Side-by-Side 2 Showroom Cards Header */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 600, color: "var(--text-primary)" }}>
            2 Showroom Photo Cards &amp; YouTube Videos
          </h2>
          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "var(--text-secondary)" }}>
            Upload a photo and paste its YouTube video link for each card. Clicking a showroom photo on the homepage plays its YouTube video immediately.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={handleSaveBoth}
          disabled={!canChange || savingAll || savingIdx !== null}
          isLoading={savingAll}
          leftIcon={<Save size={14} />}
        >
          Save Both Showrooms
        </Button>
      </div>

      {/* 3. Side-by-Side Responsive Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
          gap: "16px",
        }}
      >
        {([0, 1] as const).map((idx) => {
          const slot = showrooms[idx];
          const ytId = extractYoutubeId(slot.youtube_url);
          const hasInvalidUrl = Boolean(slot.youtube_url.trim()) && !ytId;
          const isSavingThis = savingIdx === idx || savingAll;
          const isDragOver = dragActiveIdx === idx;
          const inputId = `showroom-file-${idx}`;

          return (
            <div
              key={slot.pillar_number}
              className="card"
              style={{
                padding: "20px",
                display: "flex",
                flexDirection: "column",
                gap: "16px",
                borderColor: slot.dirty ? "var(--action-primary)" : undefined,
              }}
            >
              {/* Card Title Row */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "8px",
                  paddingBottom: "10px",
                  borderBottom: "1px solid var(--divider)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span className="ui-badge ui-badge--accent">
                    Showroom {slot.pillar_number}
                  </span>
                  <span style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-primary)" }}>
                    {slot.title || `Showroom ${slot.pillar_number}`}
                  </span>
                </div>
                {slot.dirty ? (
                  <span className="ui-badge ui-badge--warning">Unsaved</span>
                ) : (
                  <span className="ui-badge ui-badge--success">Live</span>
                )}
              </div>

              {/* Photo Dropzone & Preview */}
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <label
                  htmlFor={inputId}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActiveIdx(idx);
                  }}
                  onDragLeave={() => setDragActiveIdx(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActiveIdx(null);
                    const file = e.dataTransfer.files?.[0];
                    if (file && canChange) stageImageFile(idx, file);
                  }}
                  style={{
                    display: "block",
                    position: "relative",
                    width: "100%",
                    aspectRatio: "16 / 10",
                    borderRadius: "6px",
                    overflow: "hidden",
                    border: isDragOver
                      ? "2px dashed var(--action-primary)"
                      : "1px solid var(--border-default)",
                    background: "#0f172a",
                    cursor: canChange ? "pointer" : "default",
                  }}
                >
                  {slot.imagePreview || slot.image_url ? (
                    <img
                      src={slot.imagePreview || slot.image_url}
                      alt={slot.title}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#94a3b8",
                        gap: "6px",
                      }}
                    >
                      <ImageIcon size={28} />
                      <span style={{ fontSize: "12px" }}>Click or drag a photo here</span>
                    </div>
                  )}

                  {/* Subtle bottom caption bar */}
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      bottom: 0,
                      padding: "8px 12px",
                      background: "linear-gradient(to top, rgba(0,0,0,0.75), transparent)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      color: "#ffffff",
                      fontSize: "11px",
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                      <Upload size={13} />
                      {isDragOver
                        ? "Drop image to upload"
                        : "Click image or drag & drop to change photo"}
                    </span>
                    {ytId ? (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          background: "rgba(220, 38, 38, 0.9)",
                          padding: "2px 8px",
                          borderRadius: "999px",
                          fontWeight: 600,
                        }}
                      >
                        <Play size={10} fill="currentColor" /> Video Linked
                      </span>
                    ) : null}
                  </div>
                </label>

                <input
                  id={inputId}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/*"
                  style={{ display: "none" }}
                  disabled={!canChange}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) stageImageFile(idx, file);
                    e.currentTarget.value = "";
                  }}
                />

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <label
                      htmlFor={inputId}
                      className="ui-button ui-button--secondary ui-button--sm"
                      style={{ cursor: canChange ? "pointer" : "not-allowed" }}
                    >
                      <Upload size={13} />
                      <span>{slot.imageFile ? "Choose Another Photo" : "Upload New Photo"}</span>
                    </label>
                    {slot.imageFile ? (
                      <>
                        <span className="ui-badge ui-badge--accent" style={{ textTransform: "none" }}>
                          {slot.imageFile.name}
                        </span>
                        <button
                          type="button"
                          className="ui-button ui-button--ghost ui-button--sm"
                          onClick={() => updateSlot(idx, { imageFile: null, imagePreview: null })}
                          title="Cancel new image"
                        >
                          <X size={13} />
                        </button>
                      </>
                    ) : null}
                  </div>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    1200×800 (16:10) • JPG/PNG/WEBP
                  </span>
                </div>
              </div>

              {/* Showroom Name */}
              <FormField
                label="Showroom Name"
                id={`showroom-title-${idx}`}
              >
                <Input
                  id={`showroom-title-${idx}`}
                  value={slot.title}
                  onChange={(e) => updateSlot(idx, { title: e.target.value })}
                  placeholder={idx === 0 ? "Kakrail Flagship Showroom" : "Gulshan Avenue Showroom"}
                  disabled={!canChange}
                />
              </FormField>

              {/* YouTube Video URL Input */}
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                  }}
                >
                  <label
                    htmlFor={`showroom-yt-${idx}`}
                    className="ui-form-field__label"
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                  >
                    <Video size={15} style={{ color: "#dc2626" }} />
                    <span>YouTube Video Link (Plays on Image Click)</span>
                  </label>
                  {slot.youtube_url ? (
                    <button
                      type="button"
                      className="ui-button ui-button--ghost ui-button--sm"
                      onClick={() => {
                        updateSlot(idx, { youtube_url: "" });
                        if (previewVideoIdx === idx) setPreviewVideoIdx(null);
                      }}
                      disabled={!canChange}
                    >
                      Clear
                    </button>
                  ) : null}
                </div>

                <Input
                  id={`showroom-yt-${idx}`}
                  type="url"
                  value={slot.youtube_url}
                  onChange={(e) => updateSlot(idx, { youtube_url: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                  isError={hasInvalidUrl}
                  disabled={!canChange}
                />

                {ytId ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "8px",
                      fontSize: "12px",
                      color: "var(--success)",
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                      <CheckCircle2 size={14} />
                      Valid YouTube video detected (ID: <code>{ytId}</code>)
                    </span>
                    <button
                      type="button"
                      className="ui-button ui-button--secondary ui-button--sm"
                      onClick={() => setPreviewVideoIdx(previewVideoIdx === idx ? null : idx)}
                    >
                      <Play size={12} />
                      <span>{previewVideoIdx === idx ? "Hide Preview" : "Test Video"}</span>
                    </button>
                  </div>
                ) : hasInvalidUrl ? (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      fontSize: "12px",
                      color: "var(--danger)",
                    }}
                  >
                    <AlertCircle size={14} />
                    Enter a valid YouTube URL (e.g. youtube.com/watch?v=... or youtu.be/...)
                  </span>
                ) : (
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    Leave empty to open appointment booking, or paste a YouTube link to play the video on click.
                  </span>
                )}

                {previewVideoIdx === idx && ytId ? (
                  <div
                    style={{
                      marginTop: "6px",
                      aspectRatio: "16 / 9",
                      borderRadius: "6px",
                      overflow: "hidden",
                      border: "1px solid var(--border-default)",
                      background: "#000000",
                    }}
                  >
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${ytId}?rel=0`}
                      title={`${slot.title} Preview`}
                      style={{ width: "100%", height: "100%", border: 0 }}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : null}
              </div>

              {/* Save Card Footer */}
              <div
                style={{
                  marginTop: "auto",
                  paddingTop: "12px",
                  borderTop: "1px solid var(--divider)",
                  display: "flex",
                  justifyContent: "flex-end",
                }}
              >
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => handleSaveOne(idx)}
                  disabled={!canChange || isSavingThis}
                  isLoading={savingIdx === idx}
                  leftIcon={<Save size={14} />}
                >
                  Save Showroom {slot.pillar_number}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
