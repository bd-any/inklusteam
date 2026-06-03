"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  BatteryCharging,
  Beaker,
  CheckCircle2,
  CircuitBoard,
  Gauge,
  GitBranch,
  Heater,
  Microscope,
  MoveRight,
  Play,
  Save,
  Send,
  Waves,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { labsService } from "@/lib/api/services";
import type { LabSubmission, VirtualLab } from "@/types";
import { calculateLab, surfacePresets } from "./lab-calculations";

interface LabWorkspaceProps {
  lab: VirtualLab;
  mode: "student" | "teacher";
}

type FieldSchema = {
  key: string;
  label: string;
  unit?: string;
  type?: string;
  min?: number;
  max?: number;
};

const statusLabels: Record<VirtualLab["studentStatus"], string> = {
  not_started: "Boshlanmagan",
  in_progress: "Jarayonda",
  submitted: "Yuborilgan",
  reviewed: "Tekshirilgan",
  needs_revision: "Qayta ishlash",
};

function getFields(lab: VirtualLab): FieldSchema[] {
  const fields = lab.parametersSchema.fields;
  return Array.isArray(fields) ? (fields as FieldSchema[]) : [];
}

function toInputValue(value: unknown) {
  if (typeof value === "number" || typeof value === "string") {
    return value;
  }

  return "";
}

function getSelectOptions(field: FieldSchema) {
  if (field.key === "instrument") {
    return [
      { value: "caliper", label: "Shtangensirkul" },
      { value: "micrometer", label: "Mikrometr" },
    ];
  }

  if (field.key === "objectType") {
    return [
      { value: "ring-diameter", label: "Halqa diametri" },
      { value: "ring-thickness", label: "Halqa qalinligi" },
      { value: "block-side", label: "Parallelepiped tomoni" },
    ];
  }

  if (field.key === "surfacePair") {
    return Object.entries(surfacePresets).map(([value, preset]) => ({
      value,
      label: preset.label,
    }));
  }

  if (field.key === "mode") {
    return [
      { value: "forward", label: "To‘g‘ri ulash" },
      { value: "reverse", label: "Teskari ulash" },
    ];
  }

  return [];
}

function mergeInitialValues(lab: VirtualLab) {
  return {
    ...lab.defaultValues,
    ...(lab.latestSubmission?.inputValues ?? {}),
  };
}

function SimulationVisual({
  type,
  values,
  calculatedValues,
}: {
  type: string;
  values: Record<string, unknown>;
  calculatedValues: Record<string, number | string | boolean>;
}) {
  const current = Number(calculatedValues.current ?? calculatedValues.currentMa ?? 0);
  const efficiency = Number(calculatedValues.efficiency ?? 0);

  if (type === "spring-pendulum") {
    return (
      <div className="grid min-h-64 place-items-center rounded-lg border bg-slate-950 p-5 text-white">
        <div className="relative h-52 w-40">
          <div className="absolute left-1/2 top-0 h-12 w-1 -translate-x-1/2 bg-slate-400" />
          <div className="absolute left-1/2 top-10 h-28 w-12 -translate-x-1/2 rounded-full border-2 border-cyan-300" />
          <div
            className="absolute left-1/2 h-12 w-12 -translate-x-1/2 rounded-full bg-amber-300 shadow-lg transition-all"
            style={{ top: `${124 + Math.sin(Date.now() / 600) * 8}px` }}
          />
        </div>
      </div>
    );
  }

  if (type === "semiconductor-diode") {
    const lampOn = Boolean(calculatedValues.lampOn);
    return (
      <div className="rounded-lg border bg-slate-950 p-5 text-white">
        <div className="mx-auto flex min-h-56 max-w-xl items-center justify-between gap-4">
          <BatteryCharging className="h-12 w-12 text-amber-300" />
          <span className="h-1 flex-1 rounded bg-cyan-300" />
          <CircuitBoard className="h-12 w-12 text-emerald-300" />
          <span className="h-1 flex-1 rounded bg-cyan-300" />
          <div className={`grid h-16 w-16 place-items-center rounded-full ${lampOn ? "bg-yellow-300 text-slate-950" : "bg-slate-700 text-slate-300"}`}>
            {lampOn ? "ON" : "OFF"}
          </div>
        </div>
        <p className="mt-3 text-center text-sm text-white/70">{current.toFixed(3)} mA</p>
      </div>
    );
  }

  if (type === "poiseuille-viscosity") {
    return (
      <div className="rounded-lg border bg-slate-950 p-5 text-white">
        <div className="mx-auto flex min-h-56 max-w-xl items-center gap-4">
          <div className="h-40 w-24 rounded-b-lg border border-cyan-200 bg-cyan-300/30" />
          <div className="relative h-3 flex-1 rounded-full bg-cyan-300/30">
            <span className="absolute inset-y-0 left-0 w-2/3 rounded-full bg-cyan-300" />
          </div>
          <Waves className="h-12 w-12 text-cyan-200" />
        </div>
      </div>
    );
  }

  if (type === "electric-heater-efficiency") {
    return (
      <div className="rounded-lg border bg-slate-950 p-5 text-white">
        <div className="mx-auto grid min-h-56 max-w-md place-items-center">
          <div className="grid gap-3 text-center">
            <div className="mx-auto grid h-24 w-24 place-items-center rounded-lg border border-red-300 bg-red-400/20">
              <Heater className="h-12 w-12 text-red-300" />
            </div>
            <div className="rounded-lg bg-cyan-300/20 px-4 py-2 text-cyan-100">
              ΔT: {String(calculatedValues.deltaTemp ?? 0)} °C
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === "sliding-friction") {
    return (
      <div className="rounded-lg border bg-slate-950 p-5 text-white">
        <div className="mx-auto flex min-h-56 max-w-xl items-end gap-2">
          <div className="h-4 flex-1 rounded bg-stone-400" />
          <div className="mb-4 grid h-24 w-32 place-items-center rounded-lg bg-amber-300 text-sm font-semibold text-slate-950">
            m = {String(values.mass ?? 0)} kg
          </div>
          <MoveRight className="mb-14 h-10 w-10 text-cyan-300" />
        </div>
      </div>
    );
  }

  if (type === "simple-mechanism-efficiency") {
    return (
      <div className="rounded-lg border bg-slate-950 p-5 text-white">
        <div className="mx-auto min-h-56 max-w-xl">
          <div className="relative h-48">
            <div className="absolute bottom-6 left-8 h-2 w-96 origin-left -rotate-12 rounded bg-cyan-300" />
            <div className="absolute bottom-24 left-48 h-16 w-20 rotate-[-12deg] rounded bg-amber-300" />
          </div>
          <p className="text-sm text-white/70">η = {efficiency.toFixed(2)}%</p>
        </div>
      </div>
    );
  }

  if (type === "electrolyte-conductivity") {
    return (
      <div className="rounded-lg border bg-slate-950 p-5 text-white">
        <div className="mx-auto grid min-h-56 max-w-xl place-items-center">
          <div className="relative h-40 w-72 rounded-b-lg border border-cyan-200 bg-cyan-300/20">
            <div className="absolute left-16 top-2 h-32 w-4 rounded bg-amber-400" />
            <div className="absolute right-16 top-2 h-32 w-4 rounded bg-amber-700" />
            <Beaker className="absolute bottom-4 left-1/2 h-12 w-12 -translate-x-1/2 text-cyan-100" />
          </div>
        </div>
      </div>
    );
  }

  if (type === "current-source-efficiency" || type === "ammeter-shunt") {
    return (
      <div className="rounded-lg border bg-slate-950 p-5 text-white">
        <div className="mx-auto grid min-h-56 max-w-xl gap-4">
          <div className="grid grid-cols-[auto_1fr_auto_1fr_auto] items-center gap-3">
            <BatteryCharging className="h-11 w-11 text-amber-300" />
            <span className="h-1 rounded bg-cyan-300" />
            <Gauge className="h-11 w-11 text-emerald-300" />
            <span className="h-1 rounded bg-cyan-300" />
            <GitBranch className="h-11 w-11 text-cyan-200" />
          </div>
          <div className="rounded-lg bg-white/10 p-4">
            <p className="text-sm text-white/70">Hisoblangan natija</p>
            <p className="mt-1 text-2xl font-semibold">{type === "current-source-efficiency" ? `${efficiency.toFixed(2)}%` : `${String(calculatedValues.shuntResistance ?? 0)} Ω`}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-slate-950 p-5 text-white">
      <div className="mx-auto grid min-h-56 max-w-md place-items-center text-center">
        <div>
          <Microscope className="mx-auto h-14 w-14 text-cyan-300" />
          <p className="mt-3 text-sm text-white/70">O‘lchash simulyatori</p>
        </div>
      </div>
    </div>
  );
}

function ResultTable({ rows }: { rows: Array<Record<string, number | string | boolean>> }) {
  const columns = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));

  if (!rows.length || !columns.length) {
    return <p className="text-sm text-muted-foreground">O‘lchash natijalari hali kiritilmagan.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-muted/70">
          <tr>
            {columns.map((column) => (
              <th className="px-3 py-2 text-left font-medium" key={column}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr className="border-t" key={rowIndex}>
              {columns.map((column) => (
                <td className="px-3 py-2" key={column}>
                  {String(row[column] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function LabChart({ type, data }: { type: string; data: Array<Record<string, number | string>> }) {
  if (!data.length) {
    return null;
  }

  const keys = Object.keys(data[0]);
  const xKey = keys[0];
  const yKey = keys[1];

  return (
    <div className="h-64 rounded-lg border p-3">
      <ResponsiveContainer height="100%" width="100%">
        {type === "electric-heater-efficiency" ? (
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xKey} />
            <YAxis />
            <Tooltip />
            <Area dataKey={yKey} fill="#38bdf8" stroke="#0284c7" type="monotone" />
          </AreaChart>
        ) : (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xKey} />
            <YAxis />
            <Tooltip />
            <Line dataKey={yKey} dot={false} stroke="#0284c7" strokeWidth={2} type="monotone" />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

export function LabWorkspace({ lab, mode }: LabWorkspaceProps) {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<Record<string, unknown>>(() => mergeInitialValues(lab));
  const [conclusion, setConclusion] = useState(lab.latestSubmission?.conclusion ?? "");
  const [savedRows, setSavedRows] = useState<Array<Record<string, number | string | boolean>>>(() =>
    Array.isArray(lab.latestSubmission?.resultTable)
      ? (lab.latestSubmission?.resultTable as Array<Record<string, number | string | boolean>>)
      : [],
  );
  const [submission, setSubmission] = useState<LabSubmission | undefined>(lab.latestSubmission);

  const fields = getFields(lab);
  const calculation = useMemo(() => calculateLab(lab.simulationType, values), [lab.simulationType, values]);
  const displayRows =
    lab.simulationType === "measurement-error" || lab.simulationType === "ammeter-shunt"
      ? calculation.resultTable
      : savedRows.length
        ? savedRows
        : calculation.resultTable;
  const canSubmit = mode === "student" && conclusion.trim().length > 0 && displayRows.length > 0;
  const isSubmitted =
    submission?.status === "submitted" ||
    submission?.status === "reviewed" ||
    submission?.status === "needs_revision";

  function setField(key: string, value: unknown) {
    setValues((current) => ({
      ...current,
      [key]: value,
    }));
  }

  const saveMutation = useMutation({
    mutationFn: () =>
      labsService.saveSubmission(lab.slug, {
        inputValues: values,
        calculatedValues: calculation.calculatedValues,
        resultTable: displayRows,
        conclusion,
      }),
    onSuccess: (payload) => {
      setSubmission(payload);
      queryClient.invalidateQueries({ queryKey: ["student-lab", lab.slug] });
      queryClient.invalidateQueries({ queryKey: ["student-labs"] });
      toast.success("Laboratoriya saqlandi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Saqlashda xatolik yuz berdi");
    },
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      labsService.submitVirtualLab(lab.slug, {
        inputValues: values,
        calculatedValues: calculation.calculatedValues,
        resultTable: displayRows,
        conclusion,
      }),
    onSuccess: (payload) => {
      setSubmission(payload);
      queryClient.invalidateQueries({ queryKey: ["student-lab", lab.slug] });
      queryClient.invalidateQueries({ queryKey: ["student-labs"] });
      toast.success("Laboratoriya yuborildi");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Yuborishda xatolik yuz berdi");
    },
  });

  function addCurrentResult() {
    const row = calculation.resultTable[0];
    if (!row) {
      return;
    }

    if (lab.simulationType === "ammeter-shunt") {
      setValues((current) => ({
        ...current,
        rows: [
          ...((Array.isArray(current.rows) ? current.rows : []) as unknown[]),
          {
            length: current.rheochordLength,
            current: current.current,
            ammeterLimit: current.ammeterLimit,
          },
        ],
      }));
      return;
    }

    setSavedRows((current) => [...current, row]);
  }

  return (
    <div className="space-y-4">
      <section className="rounded-lg bg-slate-950 p-5 text-white">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="neutral">Virtual laboratoriya</Badge>
              <Badge variant={lab.isPublished ? "success" : "warning"}>
                {mode === "student" ? statusLabels[submission?.status ?? lab.studentStatus] : lab.isPublished ? "Nashr qilingan" : "Qoralama"}
              </Badge>
            </div>
            <h1 className="text-2xl font-semibold md:text-3xl">{lab.title}</h1>
            <p className="max-w-3xl text-sm leading-6 text-white/75">{lab.shortDescription}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {mode === "student" && lab.linkedTestId && isSubmitted ? (
              <Button asChild>
                <Link href={`/student/tests/${lab.linkedTestId}`}>Testga o‘tish</Link>
              </Button>
            ) : null}
            {mode === "teacher" ? (
              <>
                <Button asChild variant="outline">
                  <Link href={`/teacher/labs/${lab.slug}/submissions`}>Topshiriqlar</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={`/teacher/labs/${lab.slug}/tests`}>Testlar</Link>
                </Button>
              </>
            ) : null}
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Maqsad</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">{lab.goal}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Kerakli jihozlar</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {lab.equipment.map((item) => (
                <Badge key={item} variant="neutral">
                  {item}
                </Badge>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Nazariy qism</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {lab.theory.map((item, index) => (
                <p className="text-sm leading-6 text-muted-foreground" key={index}>
                  {item}
                </p>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Formula</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {lab.formulas.map((formula) => (
                <div className="rounded-lg border px-3 py-2" key={`${formula.label}-${formula.expression}`}>
                  <p className="text-sm font-medium">{formula.label}</p>
                  <p className="mt-1 font-mono text-sm text-muted-foreground">{formula.expression}</p>
                  {formula.description ? <p className="mt-1 text-xs text-muted-foreground">{formula.description}</p> : null}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle>Interaktiv simulyatsiya</CardTitle>
                <Activity className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <SimulationVisual calculatedValues={calculation.calculatedValues} type={lab.simulationType} values={values} />

              <div className="grid gap-3 md:grid-cols-2">
                {fields.map((field) => {
                  const options = getSelectOptions(field);
                  if (field.type === "select" || options.length) {
                    return (
                      <div className="space-y-2" key={field.key}>
                        <Label>{field.label}</Label>
                        <Select onValueChange={(value) => setField(field.key, value)} value={String(values[field.key] ?? options[0]?.value ?? "")}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {options.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-2" key={field.key}>
                      <Label>
                        {field.label}
                        {field.unit ? ` (${field.unit})` : ""}
                      </Label>
                      <Input
                        max={field.max}
                        min={field.min}
                        onChange={(event) => setField(field.key, Number(event.target.value))}
                        step="any"
                        type="number"
                        value={toInputValue(values[field.key])}
                      />
                    </div>
                  );
                })}
              </div>

              {lab.simulationType === "measurement-error" ? (
                <div className="space-y-3">
                  <Label>Takroriy o‘lchashlar (mm)</Label>
                  <div className="grid gap-2 md:grid-cols-5">
                    {((Array.isArray(values.measurements) ? values.measurements : []) as unknown[]).map((item, index) => (
                      <Input
                        key={index}
                        onChange={(event) => {
                          const next = [...((Array.isArray(values.measurements) ? values.measurements : []) as unknown[])];
                          next[index] = Number(event.target.value);
                          setField("measurements", next);
                        }}
                        step="any"
                        type="number"
                        value={toInputValue(item)}
                      />
                    ))}
                  </div>
                  <Button
                    onClick={() => setField("measurements", [...((Array.isArray(values.measurements) ? values.measurements : []) as unknown[]), 0])}
                    type="button"
                    variant="outline"
                  >
                    O‘lchash qo‘shish
                  </Button>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-2">
                <Button onClick={addCurrentResult} type="button" variant="outline">
                  <Play className="mr-2 h-4 w-4" />
                  Joriy natijani jadvalga qo‘shish
                </Button>
              </div>

              {calculation.warnings.length ? (
                <div className="rounded-lg border border-amber-300/50 bg-amber-50 p-3 text-sm text-amber-900">
                  {calculation.warnings.join(" ")}
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Hisoblangan natijalar</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-3">
              {Object.entries(calculation.calculatedValues).map(([key, value]) => (
                <div className="rounded-lg bg-muted/60 p-3" key={key}>
                  <p className="text-xs text-muted-foreground">{key}</p>
                  <p className="mt-1 text-lg font-semibold">{String(value)}</p>
                </div>
              ))}
              <div className="rounded-lg bg-muted/60 p-3 md:col-span-3">
                <p className="text-sm text-muted-foreground">{calculation.explanation}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Grafik</CardTitle>
            </CardHeader>
            <CardContent>
              <LabChart data={calculation.chartData} type={lab.simulationType} />
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tajriba jarayoni</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {lab.procedureSteps.map((step, index) => (
            <div className="flex gap-3 rounded-lg border p-3" key={step}>
              <Badge variant="primary">{index + 1}</Badge>
              <p className="text-sm leading-6 text-muted-foreground">{step}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>O‘lchash natijalari</CardTitle>
        </CardHeader>
        <CardContent>
          <ResultTable rows={displayRows} />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Xulosa</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              className="min-h-32"
              disabled={mode === "teacher"}
              onChange={(event) => setConclusion(event.target.value)}
              placeholder="Tajriba natijasi, kuzatuv va xatoliklar haqida qisqa xulosa yozing."
              value={conclusion}
            />
            {mode === "student" ? (
              <div className="flex flex-wrap gap-2">
                <Button disabled={saveMutation.isPending} onClick={() => saveMutation.mutate()} variant="outline">
                  <Save className="mr-2 h-4 w-4" />
                  {saveMutation.isPending ? "Saqlanmoqda..." : "Saqlash"}
                </Button>
                <Button disabled={!canSubmit || submitMutation.isPending} onClick={() => submitMutation.mutate()}>
                  <Send className="mr-2 h-4 w-4" />
                  {submitMutation.isPending ? "Yuborilmoqda..." : "Yuborish"}
                </Button>
                {lab.linkedTestId && isSubmitted ? (
                  <Button asChild variant="outline">
                    <Link href={`/student/tests/${lab.linkedTestId}`}>Testga o‘tish</Link>
                  </Button>
                ) : null}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>O‘qituvchi izohi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {submission?.teacherComment ? (
              <p className="rounded-lg bg-muted/60 p-3 text-sm text-muted-foreground">{submission.teacherComment}</p>
            ) : (
              <p className="text-sm text-muted-foreground">Hozircha izoh yo‘q.</p>
            )}
            {submission?.status === "reviewed" ? (
              <Badge variant="success">
                <CheckCircle2 className="mr-1 h-3 w-3" />
                Tekshirilgan
              </Badge>
            ) : null}
            {submission?.score !== undefined ? <p className="text-sm font-semibold">Ball: {submission.score}</p> : null}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Nazorat savollari</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 md:grid-cols-2">
          {lab.controlQuestions.map((question, index) => (
            <div className="rounded-lg border p-3 text-sm text-muted-foreground" key={question}>
              {index + 1}. {question}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
