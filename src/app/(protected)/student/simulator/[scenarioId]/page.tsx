import { ScenarioRunner } from "@/features/simulator/scenario-runner";

export default async function StudentSimulatorPage({
  params,
}: {
  params: Promise<{ scenarioId: string }>;
}) {
  const { scenarioId } = await params;
  return <ScenarioRunner scenarioId={scenarioId} />;
}
