"use client";

import { useState } from "react";

import { Download } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { FileTypeIcon } from "@/components/shared/file-type-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { sharedService } from "@/lib/api/services";
import { cn } from "@/lib/utils";
import type { Material } from "@/types";

export function MaterialLibrary({
  materials,
  showAttachment = true,
  columns = "responsive",
}: {
  materials: Material[];
  showAttachment?: boolean;
  columns?: "responsive" | "single";
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    title: string;
    previewUrl: string;
    fileType?: string;
    mimeType?: string;
  } | null>(null);

  async function handleDownload(material: Material) {
    try {
      setBusyId(material.id);
      await sharedService.downloadMaterial(material.id, material.title);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Materialni yuklab bo'lmadi",
      );
    } finally {
      setBusyId(null);
    }
  }

  if (!materials.length) {
    return (
      <EmptyState
        title="Hozircha materiallar yo'q"
        description="Materiallar qo'shilganda ular shu yerda ko'rinadi."
      />
    );
  }

  return (
    <div className="space-y-4">
      {preview ? (
        <Card>
          <CardContent className="space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground">Ichki ko'rish oynasi</p>
                <h3 className="text-lg font-semibold">{preview.title}</h3>
              </div>
              <Button onClick={() => setPreview(null)} variant="outline">
                Yopish
              </Button>
            </div>
            <div className="overflow-hidden rounded-2xl border border-border/70 bg-muted/20">
              {preview.mimeType?.startsWith("image/") || preview.fileType === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  alt={preview.title}
                  className="max-h-[70vh] w-full object-contain"
                  src={preview.previewUrl}
                />
              ) : preview.mimeType?.startsWith("video/") || preview.fileType === "video" ? (
                <video className="max-h-[70vh] w-full" controls src={preview.previewUrl} />
              ) : preview.mimeType?.startsWith("audio/") || preview.fileType === "audio" ? (
                <div className="p-6">
                  <audio className="w-full" controls src={preview.previewUrl} />
                </div>
              ) : preview.mimeType?.includes("pdf") || preview.fileType === "pdf" ? (
                <iframe
                  className="h-[70vh] w-full"
                  src={preview.previewUrl}
                  title={preview.title}
                />
              ) : (
                <div className="p-6 text-sm text-muted-foreground">
                  Bu format ichki ko'rish uchun moslashtirilmagan. Uni yangi oynada yoki
                  yuklab olish orqali oching.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div
        className={cn(
          "grid gap-4",
          columns === "responsive" ? "md:grid-cols-2" : "grid-cols-1",
        )}
      >
        {materials.map((material) => (
          <Card className="flex h-full flex-col" key={material.id}>
            <CardContent className="flex h-full flex-col gap-4 p-5">
              <div className="flex items-start gap-4">
                <div className="rounded-2xl bg-muted p-3 text-muted-foreground">
                  <FileTypeIcon className="h-5 w-5" type={material.type} />
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-base font-semibold">
                      {material.title}
                    </h3>
                    <Badge variant="neutral">{material.type.toUpperCase()}</Badge>
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">
                    {material.description || "Tavsif kiritilmagan."}
                  </p>
                </div>
              </div>
              <div className="grid gap-2 rounded-2xl bg-muted/70 p-4 text-sm text-muted-foreground md:grid-cols-1">
                <p>Hajm: {material.size}</p>
                {showAttachment ? <p className="md:col-span-2">Biriktirilgan: {material.attachedTo}</p> : null}
              </div>
              <div className="mt-auto grid gap-2 sm:grid-cols-1">
                <Button
                  className="w-full"
                  variant="primary"
                  disabled={material.downloadable === false || busyId === material.id}
                  onClick={() => void handleDownload(material)}
                >
                  <Download className="h-4 w-4" />
                  {busyId === material.id ? "Jarayonda..." : "Yuklab olish"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
