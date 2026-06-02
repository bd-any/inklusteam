"use client";

import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { FilePenLine, RefreshCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { FileTypeIcon } from "@/components/shared/file-type-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { teacherService } from "@/lib/api/services";
import { formatDate } from "@/lib/utils";
import type { Material } from "@/types";

export function TeacherMaterialActionsList({
  materials,
  title,
  onChanged,
}: {
  materials: Material[];
  title: string;
  onChanged: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftDescription, setDraftDescription] = useState("");
  const [replaceTarget, setReplaceTarget] = useState<{
    id: string;
    title: string;
    description: string;
  } | null>(null);

  const updateMutation = useMutation({
    mutationFn: (payload: { id: string; title: string; description: string }) =>
      teacherService.updateMaterial(payload.id, {
        title: payload.title,
        description: payload.description,
      }),
    onSuccess: () => {
      toast.success("Material yangilandi");
      setEditingId(null);
      onChanged();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Material yangilanmadi");
    },
  });

  const replaceMutation = useMutation({
    mutationFn: (payload: { id: string; title: string; description: string; file: File }) =>
      teacherService.replaceMaterial(payload.id, payload.file, {
        title: payload.title,
        description: payload.description,
      }),
    onSuccess: () => {
      toast.success("Fayl almashtirildi");
      setReplaceTarget(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      onChanged();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Faylni almashtirib bo'lmadi");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (materialId: string) => teacherService.deleteMaterial(materialId),
    onSuccess: () => {
      toast.success("Material o'chirildi");
      onChanged();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Materialni o'chirib bo'lmadi");
    },
  });

  if (!materials.length) {
    return (
      <EmptyState
        embedded
        title={`${title} topilmadi`}
        description="Bu bo'limga hali material biriktirilmagan."
      />
    );
  }

  return (
    <div className="space-y-3">
      <input
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file || !replaceTarget) {
            return;
          }

          replaceMutation.mutate({
            ...replaceTarget,
            file,
          });
        }}
        ref={fileInputRef}
        type="file"
      />

      {materials.map((material) => {
        const isEditing = editingId === material.id;
        const isBusy =
          updateMutation.isPending ||
          replaceMutation.isPending ||
          deleteMutation.isPending;

        return (
          <div className="rounded-lg border border-border/70 bg-background p-4" key={material.id}>
            <div className="space-y-4">
              <div className="flex min-w-0 items-start gap-3">
                <div className="shrink-0 rounded-md bg-muted p-3 text-muted-foreground">
                  <FileTypeIcon className="h-5 w-5" type={material.type} />
                </div>
                <div className="min-w-0 flex-1 space-y-3">
                {isEditing ? (
                  <>
                    <Input
                      onChange={(event) => setDraftTitle(event.target.value)}
                      value={draftTitle}
                    />
                    <Textarea
                      className="min-h-20"
                      onChange={(event) => setDraftDescription(event.target.value)}
                      value={draftDescription}
                    />
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-semibold">{material.title}</p>
                      <Badge variant="neutral">{material.type.toUpperCase()}</Badge>
                    </div>
                    <p className="text-sm leading-6 text-muted-foreground">
                      {material.description || "Tavsif kiritilmagan."}
                    </p>
                  </>
                )}
                </div>
              </div>
              <div className="grid gap-2 rounded-md bg-muted/60 p-3 text-xs text-muted-foreground sm:grid-cols-2">
                <p>Hajmi: {material.size}</p>
                <p>Yuklangan sana: {formatDate(material.uploadedAt)}</p>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {isEditing ? (
                  <>
                    <Button
                      className="w-full"
                      disabled={isBusy}
                      onClick={() =>
                        updateMutation.mutate({
                          id: material.id,
                          title: draftTitle,
                          description: draftDescription,
                        })
                      }
                      size="sm"
                      type="button"
                    >
                      Saqlash
                    </Button>
                    <Button
                      className="w-full"
                      disabled={isBusy}
                      onClick={() => setEditingId(null)}
                      size="sm"
                      type="button"
                      variant="outline"
                    >
                      Bekor qilish
                    </Button>
                  </>
                ) : (
                  <Button
                    className="w-full"
                    disabled={isBusy}
                    onClick={() => {
                      setEditingId(material.id);
                      setDraftTitle(material.title);
                      setDraftDescription(material.description);
                    }}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <FilePenLine className="h-4 w-4" />
                    Yangilash
                  </Button>
                )}
                <Button
                  className="w-full"
                  disabled={isBusy}
                  onClick={() => {
                    setReplaceTarget({
                      id: material.id,
                      title: material.title,
                      description: material.description,
                    });
                    fileInputRef.current?.click();
                  }}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  <RefreshCcw className="h-4 w-4" />
                  Faylni almashtirish
                </Button>
                <Button
                  className="w-full"
                  disabled={isBusy}
                  onClick={() => {
                    if (window.confirm("Materialni o'chirishni tasdiqlaysizmi?")) {
                      deleteMutation.mutate(material.id);
                    }
                  }}
                  size="sm"
                  type="button"
                  variant="danger"
                >
                  <Trash2 className="h-4 w-4" />
                  O'chirish
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
