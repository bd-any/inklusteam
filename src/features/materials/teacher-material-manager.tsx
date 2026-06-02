"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { FileTypeIcon } from "@/components/shared/file-type-icon";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { teacherService, sharedService } from "@/lib/api/services";

export function TeacherMaterialManager() {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftDescription, setDraftDescription] = useState("");

  const query = useQuery({
    queryKey: ["materials"],
    queryFn: () => sharedService.getMaterials(),
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds: string[]) => teacherService.reorderMaterials(orderedIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["materials"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (materialId: string) => teacherService.deleteMaterial(materialId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["materials"] });
      toast.success("Material o'chirildi");
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload: {
      materialId: string;
      title: string;
      description: string;
    }) =>
      teacherService.updateMaterial(payload.materialId, {
        title: payload.title,
        description: payload.description,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["materials"] });
      setEditingId(null);
      toast.success("Material yangilandi");
    },
  });

  const items = useMemo(() => query.data ?? [], [query.data]);

  function reorder(index: number, direction: "up" | "down") {
    const next = [...items];
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= next.length) {
      return;
    }

    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    reorderMutation.mutate(next.map((item) => item.id));
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Materiallarni boshqarish"
        description="Materiallar tartibini o'zgartiring, tahrirlang yoki o'chiring."
      />
      <div className="space-y-3">
        {items.map((material, index) => (
          <Card key={material.id}>
            <CardContent className="space-y-4 p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex items-start gap-4">
                  <div className="rounded-2xl bg-muted p-3 text-muted-foreground">
                    <FileTypeIcon className="h-5 w-5" type={material.type} />
                  </div>
                  <div className="space-y-2">
                    {editingId === material.id ? (
                      <>
                        <Input value={draftTitle} onChange={(event) => setDraftTitle(event.target.value)} />
                        <Input
                          value={draftDescription}
                          onChange={(event) => setDraftDescription(event.target.value)}
                        />
                      </>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold">{material.title}</h3>
                          <Badge variant="neutral">{material.type.toUpperCase()}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{material.description}</p>
                      </>
                    )}
                    <p className="text-sm text-muted-foreground">{material.attachedTo}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={() => reorder(index, "up")}
                    size="icon"
                    variant="outline"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    onClick={() => reorder(index, "down")}
                    size="icon"
                    variant="outline"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  {editingId === material.id ? (
                    <Button
                      variant="outline"
                      onClick={() =>
                        updateMutation.mutate({
                          materialId: material.id,
                          title: draftTitle,
                          description: draftDescription,
                        })
                      }
                    >
                      Saqlash
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setEditingId(material.id);
                        setDraftTitle(material.title);
                        setDraftDescription(material.description);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                      Tahrirlash
                    </Button>
                  )}
                  <Button
                    onClick={() => deleteMutation.mutate(material.id)}
                    variant="danger"
                  >
                    <Trash2 className="h-4 w-4" />
                    O'chirish
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
