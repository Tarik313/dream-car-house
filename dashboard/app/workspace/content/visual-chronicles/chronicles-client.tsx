"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { useToast } from "@/components/ui/Toast";
import type { ApiResult } from "@/lib/server/transport";
import type {
  VisualChroniclesSectionItem,
  VisualChroniclesItemData,
} from "@/lib/types";
import {
  updateVisualChroniclesSectionAction,
  updateVisualChroniclesItemAction,
  createVisualChroniclesItemAction,
  deleteVisualChroniclesItemAction,
  updateNewArrivalSectionAction,
  updateNewArrivalItemAction,
  createNewArrivalItemAction,
  deleteNewArrivalItemAction,
} from "@/app/actions/chronicles_sanctuary";
import {
  Save,
  Plus,
  Edit3,
  Trash2,
  Star,
  Upload,
  Image as ImageIcon,
  Layers,
  X,
  ArrowUp,
  ArrowDown,
  ExternalLink,
} from "lucide-react";

export type ShowcaseMode = "visual-chronicles" | "new-arrivals";

export function ChroniclesClient({
  initialData,
  userPermissions,
  mode = "visual-chronicles",
}: {
  initialData: VisualChroniclesSectionItem;
  userPermissions: string[];
  mode?: ShowcaseMode;
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const isNewArrivals = mode === "new-arrivals";
  const maxFeatured = isNewArrivals ? 2 : 5;
  const sectionLabel = isNewArrivals ? "New Arrival" : "Media & Gallery";
  const archiveRoute = isNewArrivals ? "/new-arrivals" : "/gallery";
  const defaultCtaLabel = isNewArrivals ? "See All New Arrivals" : "See All Gallery & Media";
  const archiveBadgeText = isNewArrivals ? "Arrivals Page Only" : "Gallery Page Only";

  const canChange =
    userPermissions.includes("*") ||
    (isNewArrivals
      ? userPermissions.includes("home.change_newarrivalsection") ||
        userPermissions.includes("home.change_newarrivalitem")
      : userPermissions.includes("home.change_visualchroniclessection") ||
        userPermissions.includes("home.change_visualchroniclesitem"));

  const [section, setSection] = useState<VisualChroniclesSectionItem>(initialData);
  const [editingItem, setEditingItem] = useState<VisualChroniclesItemData | null>(null);
  const [isCreatingItem, setIsCreatingItem] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [togglingId, setTogglingId] = useState<number | null>(null);

  // Section fields (use ?? so intentional empty strings persist after reload)
  const [heading, setHeading] = useState(section.heading ?? sectionLabel);
  const [subtitle, setSubtitle] = useState(section.subtitle ?? "");
  const [statsNumber] = useState(section.stats_number ?? "-");
  const [statsLabel] = useState(
    section.stats_label ?? (isNewArrivals ? "New Arrivals" : "Showroom Gallery")
  );
  const [archiveTag, setArchiveTag] = useState(section.archive_tag ?? "");
  const [archiveDesc, setArchiveDesc] = useState(section.archive_description ?? "");
  const [archiveCtaLabel, setArchiveCtaLabel] = useState(section.archive_cta_label ?? "");
  const [archiveCtaUrl, setArchiveCtaUrl] = useState(section.archive_cta_url ?? archiveRoute);
  const [isActive, setIsActive] = useState(section.is_active);

  const updateSectionAction = isNewArrivals
    ? updateNewArrivalSectionAction
    : updateVisualChroniclesSectionAction;
  const updateItemAction = isNewArrivals
    ? updateNewArrivalItemAction
    : updateVisualChroniclesItemAction;
  const createItemAction = isNewArrivals
    ? createNewArrivalItemAction
    : createVisualChroniclesItemAction;
  const deleteItemAction = isNewArrivals
    ? deleteNewArrivalItemAction
    : deleteVisualChroniclesItemAction;

  const sortedItems = [...section.items].sort((a, b) => a.order - b.order || a.id - b.id);
  const featuredCount = sortedItems.filter((i) => i.is_featured && i.is_active).length;

  const handleSaveSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canChange) return;

    startTransition(async () => {
      const res = await updateSectionAction({
        heading: heading.trim() || sectionLabel,
        subtitle: subtitle.trim(),
        stats_number: statsNumber,
        stats_label: statsLabel,
        archive_tag: archiveTag.trim(),
        archive_description: archiveDesc.trim(),
        archive_cta_label: archiveCtaLabel.trim(),
        archive_cta_url: archiveCtaUrl.trim() || archiveRoute,
        is_active: isActive,
      });
      if (res.ok) {
        setSection(res.data);
        setHeading(res.data.heading ?? "");
        setSubtitle(res.data.subtitle ?? "");
        setArchiveTag(res.data.archive_tag ?? "");
        setArchiveDesc(res.data.archive_description ?? "");
        setArchiveCtaLabel(res.data.archive_cta_label ?? "");
        setArchiveCtaUrl(res.data.archive_cta_url ?? archiveRoute);
        setIsActive(Boolean(res.data.is_active));
        showToast({
          type: "success",
          title: "Settings Saved",
          message: `${sectionLabel} section settings updated live.`,
        });
        router.refresh();
      } else {
        showToast({
          type: "error",
          title: "Save Failed",
          message: res.error.message || "Could not update settings.",
        });
      }
    });
  };

  const handleToggleFeatured = async (item: VisualChroniclesItemData, nextFeatured: boolean) => {
    if (!canChange) return;
    if (nextFeatured && featuredCount >= maxFeatured && !item.is_featured) {
      showToast({
        type: "error",
        title: `Limit Reached (Max ${maxFeatured})`,
        message: `Only ${maxFeatured} cards can be featured on the homepage. Unfeature one card first.`,
      });
      return;
    }

    setTogglingId(item.id);
    try {
      const fd = new FormData();
      fd.set("is_featured", nextFeatured ? "true" : "false");
      const res = await updateItemAction(item.id, fd);
      if (res.ok) {
        setSection((prev) => ({
          ...prev,
          items: prev.items.map((x) => (x.id === item.id ? res.data : x)),
        }));
        showToast({
          type: "success",
          title: nextFeatured ? "Featured on Homepage" : "Moved to Archive Only",
          message: nextFeatured
            ? `"${item.title}" will show on the homepage ${sectionLabel}.`
            : `"${item.title}" removed from homepage (still inside ${archiveRoute}).`,
        });
        router.refresh();
      } else {
        showToast({
          type: "error",
          title: "Update Failed",
          message: res.error.message || "Could not update featured status.",
        });
      }
    } finally {
      setTogglingId(null);
    }
  };

  const handleMoveOrder = (item: VisualChroniclesItemData, direction: "up" | "down") => {
    const idx = sortedItems.findIndex((i) => i.id === item.id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sortedItems.length) return;
    const swapItem = sortedItems[swapIdx];
    if (!swapItem) return;

    startTransition(async () => {
      const fd1 = new FormData();
      fd1.set("order", String(swapItem.order));
      const fd2 = new FormData();
      fd2.set("order", String(item.order));

      await Promise.all([
        updateItemAction(item.id, fd1),
        updateItemAction(swapItem.id, fd2),
      ]);

      setSection((prev) => ({
        ...prev,
        items: prev.items.map((i) => {
          if (i.id === item.id) return { ...i, order: swapItem.order };
          if (i.id === swapItem.id) return { ...i, order: item.order };
          return i;
        }),
      }));
      router.refresh();
    });
  };

  const handleDeleteItem = (item: VisualChroniclesItemData) => {
    if (!canChange) return;
    if (!confirm(`Delete "${item.title}" from ${sectionLabel}?`)) return;

    startTransition(async () => {
      const res = await deleteItemAction(item.id);
      if (res.ok) {
        setSection((prev) => ({
          ...prev,
          items: prev.items.filter((i) => i.id !== item.id),
        }));
        showToast({
          type: "success",
          title: "Card Deleted",
          message: `"${item.title}" has been removed.`,
        });
        router.refresh();
      } else {
        showToast({
          type: "error",
          title: "Delete Failed",
          message: res.error.message || "Could not delete card.",
        });
      }
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px", paddingBottom: "48px" }}>
      {/* 1. Section Header & Footer Settings */}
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
              Section Settings
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--text-secondary)" }}>
              Heading and footer settings for the homepage {sectionLabel} section.
            </p>
          </div>
          <Switch
            id="media-gallery-active"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            disabled={!canChange}
            label="Visible on Homepage"
          />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "12px",
          }}
        >
          <FormField label="Section Title" id="mg-heading">
            <Input
              id="mg-heading"
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              placeholder={sectionLabel}
              required
              disabled={!canChange}
            />
          </FormField>

          <FormField
            label="Footer Live Tag"
            id="mg-archive-tag"
            description="Total count is prepended automatically. Leave blank to hide."
          >
            <Input
              id="mg-archive-tag"
              value={archiveTag}
              onChange={(e) => setArchiveTag(e.target.value)}
              placeholder="SHOWROOM ARCHIVE EDITIONS"
              disabled={!canChange}
            />
          </FormField>

          <FormField
            label="See All Button Label"
            id="mg-cta-label"
            description="Total count is appended automatically"
          >
            <Input
              id="mg-cta-label"
              value={archiveCtaLabel}
              onChange={(e) => setArchiveCtaLabel(e.target.value)}
              placeholder={defaultCtaLabel}
              disabled={!canChange}
            />
          </FormField>

          <FormField label="See All Destination URL" id="mg-cta-url">
            <Input
              id="mg-cta-url"
              value={archiveCtaUrl}
              onChange={(e) => setArchiveCtaUrl(e.target.value)}
              placeholder={archiveRoute}
              disabled={!canChange}
            />
          </FormField>
        </div>

        <FormField
          label="Footer Description"
          id="mg-archive-desc"
          description="Leave blank to hide on the homepage."
        >
          <Input
            id="mg-archive-desc"
            value={archiveDesc}
            onChange={(e) => setArchiveDesc(e.target.value)}
            placeholder="Explore high-definition exterior profiles, handcrafted cockpits, and delivery chronicles."
            disabled={!canChange}
          />
        </FormField>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <Button
            type="submit"
            variant="secondary"
            disabled={!canChange || isPending}
            isLoading={isPending}
            leftIcon={<Save size={14} />}
          >
            Save Section Settings
          </Button>
        </div>
      </form>

      {/* 2. Media & Gallery Cards Manager */}
      <div className="card" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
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
            <h2 style={{ margin: 0, fontSize: "16px", fontWeight: 600, color: "var(--text-primary)" }}>
              {sectionLabel} Cards ({sortedItems.length})
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--text-secondary)" }}>
              Pick up to <strong>{maxFeatured} Featured</strong> cards to show on the Homepage. All cards appear inside <code>{archiveRoute}</code> with identical design (Photo + Title + Watch More + 5 platform icons).
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <span className={`ui-badge ${featuredCount === maxFeatured ? "ui-badge--success" : "ui-badge--accent"}`}>
              Featured on Homepage: {featuredCount} / {maxFeatured}
            </span>
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={!canChange}
              onClick={() => {
                setIsCreatingItem(true);
                setEditingItem(null);
              }}
              leftIcon={<Plus size={14} />}
            >
              {isNewArrivals ? "Add New Arrival Card" : "Add New Media Card"}
            </Button>
          </div>
        </div>

        {/* Cards List */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {sortedItems.length === 0 ? (
            <div style={{ padding: "32px", textAlign: "center", color: "var(--text-muted)" }}>
              No media cards uploaded yet. Click &ldquo;Add New Media Card&rdquo; to create your first one.
            </div>
          ) : (
            sortedItems.map((item, idx) => {
              const imgSrc = item.image_url || item.front_image_url || item.front_image || "";
              const socialStatuses = [
                { key: "FB", url: item.facebook_url },
                { key: "IG", url: item.instagram_url },
                { key: "YT", url: item.youtube_url },
                { key: "TT", url: item.tiktok_url },
                { key: "TH", url: item.threads_url },
              ];

              return (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "14px",
                    padding: "12px",
                    borderRadius: "6px",
                    border: item.is_featured
                      ? "1px solid var(--action-primary)"
                      : "1px solid var(--border-default)",
                    background: item.is_featured ? "var(--tab-active-bg)" : "var(--surface-primary)",
                  }}
                >
                  {/* Reorder */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
                    <button
                      type="button"
                      className="icon-button"
                      style={{ width: "24px", height: "22px" }}
                      onClick={() => handleMoveOrder(item, "up")}
                      disabled={idx === 0 || isPending}
                      title="Move Up"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-secondary)" }}>
                      #{idx + 1}
                    </span>
                    <button
                      type="button"
                      className="icon-button"
                      style={{ width: "24px", height: "22px" }}
                      onClick={() => handleMoveOrder(item, "down")}
                      disabled={idx === sortedItems.length - 1 || isPending}
                      title="Move Down"
                    >
                      <ArrowDown size={13} />
                    </button>
                  </div>

                  {/* Thumbnail */}
                  <div
                    style={{
                      width: "120px",
                      height: "75px",
                      borderRadius: "4px",
                      overflow: "hidden",
                      border: "1px solid var(--border-default)",
                      background: "#0f172a",
                      flexShrink: 0,
                    }}
                  >
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={item.title}
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "100%",
                          height: "100%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#94a3b8",
                        }}
                      >
                        <ImageIcon size={20} />
                      </div>
                    )}
                  </div>

                  {/* Title & Social Link Status Pills */}
                  <div style={{ flex: "1 1 220px", minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                      <strong style={{ fontSize: "14px", color: "var(--text-primary)" }}>
                        {item.title}
                      </strong>
                      {item.is_featured ? (
                        <span className="ui-badge ui-badge--accent">
                          <Star size={11} fill="currentColor" /> Featured (Homepage)
                        </span>
                      ) : (
                        <span className="ui-badge ui-badge--neutral">{archiveBadgeText}</span>
                      )}
                      {!item.is_active ? (
                        <span className="ui-badge ui-badge--warning">Hidden</span>
                      ) : null}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "8px", flexWrap: "wrap" }}>
                      {socialStatuses.map((s) => (
                        <span
                          key={s.key}
                          className={`ui-badge ${s.url ? "ui-badge--success" : "ui-badge--neutral"}`}
                          style={{ opacity: s.url ? 1 : 0.45 }}
                          title={s.url ? `${s.key}: ${s.url}` : `${s.key}: Not linked`}
                        >
                          {s.key} {s.url ? "✓" : ""}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Featured Toggle + Actions */}
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                    <Switch
                      id={`feat-${item.id}`}
                      checked={Boolean(item.is_featured)}
                      onChange={(e) => handleToggleFeatured(item, e.target.checked)}
                      disabled={!canChange || togglingId === item.id}
                      label="Feature on Homepage"
                    />

                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setEditingItem(item);
                          setIsCreatingItem(false);
                        }}
                        leftIcon={<Edit3 size={13} />}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        onClick={() => handleDeleteItem(item)}
                        disabled={!canChange || isPending}
                        leftIcon={<Trash2 size={13} />}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 3. Add / Edit Modal */}
      {(editingItem || isCreatingItem) && (
        <MediaCardModal
          mode={mode}
          maxFeatured={maxFeatured}
          sectionLabel={sectionLabel}
          archiveRoute={archiveRoute}
          sectionId={section.id || 1}
          item={editingItem}
          isCreating={isCreatingItem}
          featuredCount={featuredCount}
          nextOrder={sortedItems.length + 1}
          createAction={createItemAction}
          updateAction={updateItemAction}
          onClose={() => {
            setEditingItem(null);
            setIsCreatingItem(false);
          }}
          onSaved={(savedItem) => {
            if (isCreatingItem) {
              setSection((prev) => ({ ...prev, items: [...prev.items, savedItem] }));
            } else {
              setSection((prev) => ({
                ...prev,
                items: prev.items.map((i) => (i.id === savedItem.id ? savedItem : i)),
              }));
            }
            setEditingItem(null);
            setIsCreatingItem(false);
            showToast({
              type: "success",
              title: isCreatingItem ? "Card Added" : "Card Updated",
              message: `"${savedItem.title}" saved and published.`,
            });
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function MediaCardModal({
  mode,
  maxFeatured,
  sectionLabel,
  archiveRoute,
  sectionId,
  item,
  isCreating,
  featuredCount,
  nextOrder,
  createAction,
  updateAction,
  onClose,
  onSaved,
}: {
  mode: ShowcaseMode;
  maxFeatured: number;
  sectionLabel: string;
  archiveRoute: string;
  sectionId: number;
  item: VisualChroniclesItemData | null;
  isCreating: boolean;
  featuredCount: number;
  nextOrder: number;
  createAction: (formData: FormData) => Promise<ApiResult<VisualChroniclesItemData>>;
  updateAction: (id: number, formData: FormData) => Promise<ApiResult<VisualChroniclesItemData>>;
  onClose: () => void;
  onSaved: (item: VisualChroniclesItemData) => void;
}) {
  const [title, setTitle] = useState(item?.title || "");
  const [order, setOrder] = useState<number>(item?.order || nextOrder);
  const [isFeatured, setIsFeatured] = useState<boolean>(Boolean(item?.is_featured));
  const [isActive, setIsActive] = useState<boolean>(item?.is_active ?? true);

  const [facebookUrl, setFacebookUrl] = useState(item?.facebook_url || "");
  const [instagramUrl, setInstagramUrl] = useState(item?.instagram_url || "");
  const [youtubeUrl, setYoutubeUrl] = useState(item?.youtube_url || "");
  const [tiktokUrl, setTiktokUrl] = useState(item?.tiktok_url || "");
  const [threadsUrl, setThreadsUrl] = useState(item?.threads_url || "");

  const [frontImageUrl, setFrontImageUrl] = useState(item?.front_image_url || "");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const existingPreview = item?.image_url || item?.front_image_url || item?.front_image || "";
  const activePreview = previewUrl || frontImageUrl || existingPreview;
  const cannotFeatureMore = !item?.is_featured && featuredCount >= maxFeatured;

  const handleFilePick = (picked: File | null) => {
    if (!picked) return;
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Card Name / Title is required.");
      return;
    }
    if (!file && !frontImageUrl.trim() && !existingPreview) {
      setError("Please upload a photo or paste an image URL.");
      return;
    }
    if (isFeatured && cannotFeatureMore) {
      setError(`Maximum ${maxFeatured} cards can be featured on the Homepage. Unfeature one card first.`);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const fd = new FormData();
    fd.set("section", String(sectionId));
    fd.set("card_type", item?.card_type || "tri");
    fd.set("order", String(order));
    fd.set("title", title.trim());
    fd.set("front_alt", title.trim());
    fd.set("front_image_url", frontImageUrl.trim());
    fd.set("is_featured", isFeatured ? "true" : "false");
    fd.set("is_active", isActive ? "true" : "false");
    fd.set("facebook_url", facebookUrl.trim());
    fd.set("instagram_url", instagramUrl.trim());
    fd.set("youtube_url", youtubeUrl.trim());
    fd.set("tiktok_url", tiktokUrl.trim());
    fd.set("threads_url", threadsUrl.trim());
    fd.set("front_badge", "");
    fd.set("back_pill", "");
    fd.set("back_number", "");
    fd.set("description", "");
    fd.set("specs", "[]");
    fd.set("cta_label", "");
    fd.set("cta_url", archiveRoute);

    if (file) {
      fd.set("front_image", file);
    }

    try {
      const res = isCreating
        ? await createAction(fd)
        : item
        ? await updateAction(item.id, fd)
        : null;

      if (res?.ok) {
        onSaved(res.data);
      } else {
        setError(res?.error?.message || "Failed to save media card.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error saving media card.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "16px",
      }}
      onClick={onClose}
    >
      <div
        className="card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "680px",
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "24px",
          background: "var(--surface-primary)",
          borderRadius: "8px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingBottom: "12px",
            marginBottom: "16px",
            borderBottom: "1px solid var(--divider)",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "var(--text-primary)" }}>
            {isCreating ? `Add New ${sectionLabel} Card` : `Edit: ${item?.title}`}
          </h3>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {error ? (
          <div
            style={{
              padding: "10px 12px",
              borderRadius: "4px",
              background: "#fdf2f2",
              border: "1px solid #fecaca",
              color: "var(--danger)",
              fontSize: "12px",
              marginBottom: "16px",
            }}
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Photo Dropzone */}
          <div>
            <label className="ui-form-field__label" style={{ display: "block", marginBottom: "6px" }}>
              Card Photo <span className="ui-form-field__required">*</span>
            </label>
            <label
              htmlFor="mg-modal-file"
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleFilePick(e.dataTransfer.files?.[0] || null);
              }}
              style={{
                display: "block",
                position: "relative",
                width: "100%",
                aspectRatio: "16 / 9",
                maxHeight: "220px",
                borderRadius: "6px",
                overflow: "hidden",
                border: dragOver ? "2px dashed var(--action-primary)" : "1px solid var(--border-default)",
                background: "#0f172a",
                cursor: "pointer",
              }}
            >
              {activePreview ? (
                <img
                  src={activePreview}
                  alt={title || "Preview"}
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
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
                  <span style={{ fontSize: "12px" }}>Click or drag &amp; drop a photo here</span>
                </div>
              )}
              <div
                style={{
                  position: "absolute",
                  insetInline: 0,
                  bottom: 0,
                  padding: "8px 12px",
                  background: "linear-gradient(to top, rgba(0,0,0,0.75), transparent)",
                  color: "#ffffff",
                  fontSize: "11px",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <Upload size={13} />
                <span>{file ? `Selected: ${file.name}` : "Click image or drop file to upload (JPG, PNG, WEBP)"}</span>
              </div>
            </label>
            <input
              id="mg-modal-file"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*"
              style={{ display: "none" }}
              onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "12px" }}>
            <FormField label="Card Name / Title (Shown on Back)" id="mg-modal-title" required>
              <Input
                id="mg-modal-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Mercedes-Maybach S 680 Bi-Turbo V12"
                required
              />
            </FormField>

            <FormField label="Display Order" id="mg-modal-order">
              <Input
                id="mg-modal-order"
                type="number"
                min={1}
                value={order}
                onChange={(e) => setOrder(parseInt(e.target.value, 10) || 1)}
              />
            </FormField>
          </div>

          <FormField
            label="Or Paste Remote Image URL (Optional)"
            id="mg-modal-remote-img"
            description="Only needed if not uploading a file directly"
          >
            <Input
              id="mg-modal-remote-img"
              type="url"
              value={frontImageUrl}
              onChange={(e) => setFrontImageUrl(e.target.value)}
              placeholder="https://..."
            />
          </FormField>

          {/* Featured & Active Switches */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "20px",
              padding: "12px",
              borderRadius: "6px",
              background: "var(--surface-secondary)",
              border: "1px solid var(--border-default)",
            }}
          >
            <Switch
              id="mg-modal-featured"
              checked={isFeatured}
              disabled={cannotFeatureMore && !isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              label={`Feature on Homepage (${featuredCount}/${maxFeatured} used)`}
              description={
                cannotFeatureMore && !isFeatured
                  ? `${maxFeatured} cards already featured — unfeature another first`
                  : `Shown in the ${maxFeatured} homepage cards (otherwise appears in ${archiveRoute})`
              }
            />
            <Switch
              id="mg-modal-active"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              label="Published / Active"
              description="Visible on the website"
            />
          </div>

          {/* 5 Platform Links */}
          <div
            style={{
              padding: "14px",
              borderRadius: "6px",
              border: "1px solid var(--border-default)",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <strong style={{ fontSize: "13px", color: "var(--text-primary)" }}>
                Watch More — 5 Social / Video Platform Links
              </strong>
              <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                Shown as 5 icons on the back of this card
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <FormField label="Facebook URL" id="mg-fb">
                <Input
                  id="mg-fb"
                  type="url"
                  value={facebookUrl}
                  onChange={(e) => setFacebookUrl(e.target.value)}
                  placeholder="https://facebook.com/..."
                />
              </FormField>
              <FormField label="Instagram URL" id="mg-ig">
                <Input
                  id="mg-ig"
                  type="url"
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  placeholder="https://instagram.com/..."
                />
              </FormField>
              <FormField label="YouTube URL" id="mg-yt">
                <Input
                  id="mg-yt"
                  type="url"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://youtube.com/..."
                />
              </FormField>
              <FormField label="TikTok URL" id="mg-tt">
                <Input
                  id="mg-tt"
                  type="url"
                  value={tiktokUrl}
                  onChange={(e) => setTiktokUrl(e.target.value)}
                  placeholder="https://tiktok.com/@..."
                />
              </FormField>
              <div style={{ gridColumn: "span 2" }}>
                <FormField label="Threads URL" id="mg-th">
                  <Input
                    id="mg-th"
                    type="url"
                    value={threadsUrl}
                    onChange={(e) => setThreadsUrl(e.target.value)}
                    placeholder="https://threads.net/@..."
                  />
                </FormField>
              </div>
            </div>
          </div>

          {/* Modal Actions */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "8px",
              paddingTop: "10px",
              borderTop: "1px solid var(--divider)",
            }}
          >
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
              disabled={isSubmitting}
              leftIcon={<Save size={14} />}
            >
              {isCreating
                ? mode === "new-arrivals"
                  ? "Add Arrival Card"
                  : "Add Media Card"
                : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
