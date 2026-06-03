export interface LabCalculationResult {
  calculatedValues: Record<string, number | string | boolean>;
  resultTable: Array<Record<string, number | string | boolean>>;
  warnings: string[];
  chartData: Array<Record<string, number | string>>;
  explanation: string;
}

const G = 9.81;
const WATER_HEAT_CAPACITY = 4180;
const WATER_DENSITY = 1000;
const COPPER_EQUIVALENT = 3.29e-7;
const COPPER_MOLAR_MASS = 0.063546;
const AVOGADRO = 6.02214076e23;

export const surfacePresets = {
  "wood-metal": { label: "Yog‘och - temir", staticMu: 0.42, kineticMu: 0.3 },
  "aluminum-metal": { label: "Alyuminiy - temir", staticMu: 0.36, kineticMu: 0.27 },
  "wood-aluminum": { label: "Yog‘och - alyuminiy", staticMu: 0.38, kineticMu: 0.28 },
  "rubber-metal": { label: "Rezina - metall", staticMu: 0.7, kineticMu: 0.55 },
  "plastic-wood": { label: "Plastik - yog‘och", staticMu: 0.32, kineticMu: 0.22 },
} as const;

function numeric(value: unknown, fallback = 0) {
  const next = Number(value);
  return Number.isFinite(next) ? next : fallback;
}

function round(value: number, digits = 3) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function asRows(value: unknown): Array<Record<string, unknown>> {
  return Array.isArray(value) ? (value as Array<Record<string, unknown>>) : [];
}

function buildResult(
  calculatedValues: LabCalculationResult["calculatedValues"],
  resultTable: LabCalculationResult["resultTable"],
  warnings: string[],
  chartData: LabCalculationResult["chartData"],
  explanation: string,
): LabCalculationResult {
  return { calculatedValues, resultTable, warnings, chartData, explanation };
}

export function calculateLab(simulationType: string, values: Record<string, unknown>): LabCalculationResult {
  switch (simulationType) {
    case "measurement-error":
      return calculateMeasurement(values);
    case "ammeter-shunt":
      return calculateAmmeter(values);
    case "simple-mechanism-efficiency":
      return calculateSimpleMechanism(values);
    case "spring-pendulum":
      return calculateSpringPendulum(values);
    case "electrolyte-conductivity":
      return calculateElectrolyte(values);
    case "sliding-friction":
      return calculateFriction(values);
    case "poiseuille-viscosity":
      return calculatePoiseuille(values);
    case "semiconductor-diode":
      return calculateDiode(values);
    case "electric-heater-efficiency":
      return calculateHeater(values);
    case "current-source-efficiency":
      return calculateCurrentSource(values);
    default:
      return buildResult({}, [], ["Bu simulyatsiya turi hali sozlanmagan."], [], "");
  }
}

function calculateMeasurement(values: Record<string, unknown>) {
  const measurements = (Array.isArray(values.measurements) ? values.measurements : [])
    .map((item) => numeric(item))
    .filter((item) => item > 0);
  const average = measurements.reduce((sum, item) => sum + item, 0) / Math.max(measurements.length, 1);
  const errors = measurements.map((item) => Math.abs(item - average));
  const absoluteError = errors.reduce((sum, item) => sum + item, 0) / Math.max(errors.length, 1);
  const relativeError = average > 0 ? (absoluteError / average) * 100 : 0;
  const resultTable = measurements.map((measurement, index) => ({
    N: index + 1,
    "O‘lchash (mm)": round(measurement, 4),
    "Δx (mm)": round(errors[index], 4),
  }));

  return buildResult(
    {
      average: round(average, 4),
      absoluteError: round(absoluteError, 4),
      relativeError: round(relativeError, 2),
      minInterval: round(average - absoluteError, 4),
      maxInterval: round(average + absoluteError, 4),
    },
    resultTable,
    measurements.length < 3 ? ["Kamida uchta takroriy o‘lchash kiriting."] : [],
    resultTable.map((row) => ({ N: Number(row.N), measurement: Number(row["O‘lchash (mm)"]) })),
    `O‘rtacha qiymat ${round(average, 4)} mm, nisbiy xatolik ${round(relativeError, 2)}%.`,
  );
}

function calculateAmmeter(values: Record<string, unknown>) {
  const ammeterResistance = numeric(values.ammeterResistance, 15.576);
  const seedRows = asRows(values.rows);
  const rows = seedRows.length
    ? seedRows
    : [
        {
          length: numeric(values.rheochordLength, 25),
          current: numeric(values.current, 0.2),
          ammeterLimit: numeric(values.ammeterLimit, 0.005),
        },
      ];
  const resultTable = rows.map((row, index) => {
    const current = numeric(row.current, numeric(values.current, 0.2));
    const limit = numeric(row.ammeterLimit, numeric(values.ammeterLimit, 0.005));
    const n = limit > 0 ? current / limit : 0;
    const shuntResistance = n > 1 ? ammeterResistance / (n - 1) : 0;

    return {
      N: index + 1,
      "l (sm)": round(numeric(row.length, 0), 2),
      "I (A)": round(current, 3),
      "I0 (A)": round(limit, 4),
      n: round(n, 3),
      "Rsh (Ω)": round(shuntResistance, 4),
      "Ish (A)": round(Math.max(current - limit, 0), 4),
    };
  });
  const first = resultTable[0] ?? {};

  return buildResult(
    {
      n: Number(first.n ?? 0),
      shuntResistance: Number(first["Rsh (Ω)"] ?? 0),
      shuntCurrent: Number(first["Ish (A)"] ?? 0),
    },
    resultTable,
    resultTable.some((row) => Number(row.n) <= 1)
      ? ["I qiymati I0 dan katta bo‘lishi kerak, aks holda shunt formulasi ishlamaydi."]
      : [],
    resultTable.map((row) => ({ length: Number(row["l (sm)"]), shunt: Number(row["Rsh (Ω)"]) })),
    `Tokning bir qismi shuntdan o‘tadi; birinchi satr uchun Rsh = ${first["Rsh (Ω)"] ?? 0} Ω.`,
  );
}

function calculateSimpleMechanism(values: Record<string, unknown>) {
  const mass = numeric(values.mass, 0.5);
  const height = numeric(values.height, 0.25);
  const length = numeric(values.length, 1.2);
  const pullingForce = numeric(values.pullingForce, 1.4);
  const usefulWork = mass * G * height;
  const totalWork = pullingForce * length;
  const efficiency = totalWork > 0 ? (usefulWork / totalWork) * 100 : 0;
  const frictionLoss = Math.max(totalWork - usefulWork, 0);
  const row = {
    "m (kg)": round(mass, 3),
    "h (m)": round(height, 3),
    "l (m)": round(length, 3),
    "F (N)": round(pullingForce, 3),
    "Af (J)": round(usefulWork, 3),
    "Au (J)": round(totalWork, 3),
    "η (%)": round(efficiency, 2),
  };

  return buildResult(
    { usefulWork: round(usefulWork, 3), totalWork: round(totalWork, 3), efficiency: round(efficiency, 2), frictionLoss: round(frictionLoss, 3) },
    [row],
    [
      mass <= 0 ? "Massa musbat bo‘lishi kerak." : "",
      length <= 0 || height <= 0 ? "Uzunlik va balandlik musbat bo‘lishi kerak." : "",
      height > length ? "Balandlik qiya tekislik uzunligidan katta bo‘la olmaydi." : "",
      efficiency > 100 ? "FIK 100% dan oshdi; tortish kuchi yoki o‘lchovlarni tekshiring." : "",
    ].filter(Boolean),
    Array.from({ length: 8 }, (_, index) => {
      const h = 0.05 + index * 0.05;
      const af = mass * G * h;
      return { height: round(h, 2), efficiency: round((af / totalWork) * 100, 2) };
    }),
    `FIK ${round(efficiency, 2)}%; ishqalanish va yo‘qotishlar ${round(frictionLoss, 3)} J atrofida.`,
  );
}

function calculateSpringPendulum(values: Record<string, unknown>) {
  const mass = numeric(values.mass, 0.1);
  const springConstant = numeric(values.springConstant, 24);
  const oscillations = numeric(values.oscillations, 40);
  const theoreticalPeriod = springConstant > 0 ? 2 * Math.PI * Math.sqrt(mass / springConstant) : 0;
  const measuredTime = numeric(values.measuredTime, theoreticalPeriod * oscillations * 1.02);
  const period = oscillations > 0 ? measuredTime / oscillations : 0;
  const angularFrequency = period > 0 ? (2 * Math.PI) / period : 0;
  const difference = theoreticalPeriod > 0 ? Math.abs(period - theoreticalPeriod) : 0;
  const amplitude = numeric(values.amplitude, 5);
  const chartData = Array.from({ length: 36 }, (_, index) => {
    const t = index * period / 6;
    return { t: round(t, 2), x: round(amplitude * Math.sin(angularFrequency * t), 3) };
  });

  return buildResult(
    {
      period: round(period, 4),
      angularFrequency: round(angularFrequency, 4),
      theoreticalPeriod: round(theoreticalPeriod, 4),
      difference: round(difference, 4),
      measuredTime: round(measuredTime, 3),
    },
    [
      {
        "m (kg)": round(mass, 3),
        "k (N/m)": round(springConstant, 2),
        N: round(oscillations, 0),
        "t (s)": round(measuredTime, 3),
        "T (s)": round(period, 4),
        "ω (s⁻¹)": round(angularFrequency, 4),
        "Tnaz (s)": round(theoreticalPeriod, 4),
      },
    ],
    [
      mass <= 0 ? "Massa musbat bo‘lishi kerak." : "",
      springConstant <= 0 ? "Prujina bikrligi musbat bo‘lishi kerak." : "",
      oscillations <= 0 ? "Tebranishlar soni musbat bo‘lishi kerak." : "",
    ].filter(Boolean),
    chartData,
    `Eksperimental T = ${round(period, 4)} s, nazariy T = ${round(theoreticalPeriod, 4)} s.`,
  );
}

function calculateElectrolyte(values: Record<string, unknown>) {
  const current = numeric(values.current, 1.5);
  const timeSec = numeric(values.timeSec, numeric(values.timeMinutes, 20) * 60);
  const massBefore = numeric(values.massBefore, 35.42);
  const massAfter = numeric(values.massAfter, 36.01);
  const deltaMassG = massAfter - massBefore;
  const deltaMassKg = deltaMassG / 1000;
  const charge = current * timeSec;
  const electrochemicalEquivalent = charge > 0 ? deltaMassKg / charge : 0;
  const faradayFromExperiment = electrochemicalEquivalent > 0 ? COPPER_MOLAR_MASS / (2 * electrochemicalEquivalent) : 0;
  const electronCharge = faradayFromExperiment > 0 ? faradayFromExperiment / AVOGADRO : 0;
  const theoreticalMassG = COPPER_EQUIVALENT * charge * 1000;

  return buildResult(
    {
      deltaMassG: round(deltaMassG, 5),
      charge: round(charge, 2),
      electrochemicalEquivalent: electrochemicalEquivalent.toExponential(3),
      faradayFromExperiment: round(faradayFromExperiment, 2),
      electronCharge: electronCharge.toExponential(3),
      theoreticalMassG: round(theoreticalMassG, 5),
    },
    [
      {
        "I (A)": round(current, 3),
        "t (s)": round(timeSec, 1),
        "m1 (g)": round(massBefore, 4),
        "m2 (g)": round(massAfter, 4),
        "Δm (g)": round(deltaMassG, 5),
        "k (kg/C)": electrochemicalEquivalent.toExponential(3),
      },
    ],
    [
      current <= 0 ? "Tok kuchi musbat bo‘lishi kerak." : "",
      timeSec <= 0 ? "Vaqt musbat bo‘lishi kerak." : "",
      deltaMassG <= 0 ? "Katod massasi tajribadan keyin ortishi kerak." : "",
    ].filter(Boolean),
    [{ label: "Tajriba", mass: round(deltaMassG, 5) }, { label: "Nazariya", mass: round(theoreticalMassG, 5) }],
    `Δm = ${round(deltaMassG, 5)} g, k = ${electrochemicalEquivalent.toExponential(3)} kg/C.`,
  );
}

function calculateFriction(values: Record<string, unknown>) {
  const presetKey = String(values.surfacePair ?? "wood-metal") as keyof typeof surfacePresets;
  const preset = surfacePresets[presetKey] ?? surfacePresets["wood-metal"];
  const mass = numeric(values.mass, 0.8);
  const pullingForce = numeric(values.pullingForce, 2.4);
  const normalForce = mass * G;
  const measuredMu = normalForce > 0 ? pullingForce / normalForce : 0;
  const staticLimit = preset.staticMu * normalForce;
  const kineticForce = preset.kineticMu * normalForce;
  const motionState =
    pullingForce < staticLimit * 0.98
      ? "Harakatlanmaydi"
      : Math.abs(pullingForce - kineticForce) / Math.max(kineticForce, 1) < 0.15
        ? "Tekis sirpanadi"
        : "Tezlanadi";

  return buildResult(
    { normalForce: round(normalForce, 3), frictionCoefficient: round(measuredMu, 3), staticLimit: round(staticLimit, 3), kineticForce: round(kineticForce, 3), motionState },
    [
      {
        Sirt: preset.label,
        "m (kg)": round(mass, 3),
        "F (N)": round(pullingForce, 3),
        "N (N)": round(normalForce, 3),
        μ: round(measuredMu, 3),
        Holat: motionState,
      },
    ],
    [mass <= 0 ? "Massa musbat bo‘lishi kerak." : "", pullingForce < 0 ? "Tortish kuchi manfiy bo‘la olmaydi." : ""].filter(Boolean),
    Object.values(surfacePresets).map((item) => ({ surface: item.label, mu: item.kineticMu })),
    `${preset.label} uchun hisoblangan μ = ${round(measuredMu, 3)}; holat: ${motionState}.`,
  );
}

function calculatePoiseuille(values: Record<string, unknown>) {
  const radius = numeric(values.radiusMm, 0.8) / 1000;
  const length = numeric(values.lengthCm, 30) / 100;
  const h1 = numeric(values.h1, 90) / 100;
  const h2 = numeric(values.h2, 86) / 100;
  const capillaryHeight = numeric(values.capillaryHeight, 35) / 100;
  const volume = numeric(values.volumeMl, 100) / 1_000_000;
  const timeSec = numeric(values.timeSec, 110);
  const pressure = WATER_DENSITY * G * ((h1 + h2) / 2 - capillaryHeight);
  const flowRate = timeSec > 0 ? volume / timeSec : 0;
  const viscosity = volume > 0 && length > 0 ? (Math.PI * radius ** 4 * pressure * timeSec) / (8 * volume * length) : 0;

  return buildResult(
    { pressure: round(pressure, 2), flowRate: flowRate.toExponential(3), viscosity: round(viscosity, 6) },
    [
      {
        "r (mm)": round(radius * 1000, 3),
        "l (cm)": round(length * 100, 2),
        "V (ml)": round(volume * 1_000_000, 2),
        "t (s)": round(timeSec, 2),
        "Qv (m³/s)": flowRate.toExponential(3),
        "η (Pa·s)": round(viscosity, 6),
      },
    ],
    [
      pressure <= 0 ? "Bosim farqi musbat bo‘lishi kerak." : "",
      radius <= 0 || length <= 0 ? "Radius va uzunlik musbat bo‘lishi kerak." : "",
      volume <= 0 || timeSec <= 0 ? "Hajm va vaqt musbat bo‘lishi kerak." : "",
    ].filter(Boolean),
    Array.from({ length: 8 }, (_, index) => {
      const r = (0.3 + index * 0.2) / 1000;
      const q = (Math.PI * r ** 4 * pressure) / (8 * Math.max(viscosity, 0.001) * length);
      return { radius: round(r * 1000, 2), flowRate: Number(q.toExponential(3)) };
    }),
    `Oqim tezligi ${flowRate.toExponential(3)} m³/s, yopishqoqlik ${round(viscosity, 6)} Pa·s.`,
  );
}

function calculateDiode(values: Record<string, unknown>) {
  const mode = String(values.mode ?? "forward");
  const voltage = numeric(values.voltage, 4);
  const resistance = numeric(values.resistance, 220);
  const forwardVoltage = Math.max(voltage - 0.7, 0);
  const currentA = mode === "forward" ? forwardVoltage / Math.max(resistance, 1) : -0.00002 * Math.max(Math.abs(voltage), 0);
  const currentMa = currentA * 1000;
  const lampOn = mode === "forward" && currentMa > 5;
  const chartData = Array.from({ length: 17 }, (_, index) => {
    const u = -4 + index * 0.5;
    const i = u > 0.7 ? ((u - 0.7) / Math.max(resistance, 1)) * 1000 : -0.02 * Math.abs(u);
    return { voltage: round(u, 2), current: round(i, 3) };
  });

  return buildResult(
    { currentMa: round(currentMa, 4), lampOn, mode },
    [
      {
        Rejim: mode === "forward" ? "To‘g‘ri ulash" : "Teskari ulash",
        "U (V)": round(voltage, 3),
        "I (mA)": round(currentMa, 4),
        Chiroq: lampOn ? "Yonadi" : "Yonmaydi",
      },
    ],
    [resistance <= 0 ? "Qarshilik musbat bo‘lishi kerak." : ""].filter(Boolean),
    chartData,
    mode === "forward"
      ? `To‘g‘ri ulanishda tok ${round(currentMa, 4)} mA.`
      : `Teskari ulanishda faqat juda kichik oqish toki ko‘rsatiladi.`,
  );
}

function calculateHeater(values: Record<string, unknown>) {
  const waterMass = numeric(values.waterMass, 0.25);
  const current = numeric(values.current, 1.2);
  const voltage = numeric(values.voltage, 220);
  const timeSec = numeric(values.timeSec, 180);
  const initialTemp = numeric(values.initialTemp, 20);
  const finalTemp = numeric(values.finalTemp, 42);
  const deltaTemp = finalTemp - initialTemp;
  const usefulHeat = waterMass * WATER_HEAT_CAPACITY * deltaTemp;
  const electricalEnergy = current * voltage * timeSec;
  const efficiency = electricalEnergy > 0 ? (usefulHeat / electricalEnergy) * 100 : 0;

  return buildResult(
    { usefulHeat: round(usefulHeat, 2), electricalEnergy: round(electricalEnergy, 2), efficiency: round(efficiency, 2), deltaTemp: round(deltaTemp, 2) },
    [
      {
        "m (kg)": round(waterMass, 3),
        "I (A)": round(current, 3),
        "U (V)": round(voltage, 2),
        "t (s)": round(timeSec, 1),
        "ΔT (°C)": round(deltaTemp, 2),
        "Qc (J)": round(usefulHeat, 2),
        "Q (J)": round(electricalEnergy, 2),
        "η (%)": round(efficiency, 2),
      },
    ],
    [
      waterMass <= 0 ? "Suv massasi musbat bo‘lishi kerak." : "",
      current <= 0 || voltage <= 0 || timeSec <= 0 ? "Tok, kuchlanish va vaqt musbat bo‘lishi kerak." : "",
      deltaTemp <= 0 ? "Yakuniy temperatura boshlang‘ich temperaturadan katta bo‘lishi kerak." : "",
      efficiency > 100 ? "FIK 100% dan oshdi; o‘lchovlarni tekshiring." : "",
    ].filter(Boolean),
    Array.from({ length: 8 }, (_, index) => {
      const t = (index + 1) * (timeSec / 8);
      return { time: round(t, 1), temperature: round(initialTemp + (deltaTemp * t) / timeSec, 2) };
    }),
    `Suv olgan issiqlik ${round(usefulHeat, 2)} J, FIK ${round(efficiency, 2)}%.`,
  );
}

function calculateCurrentSource(values: Record<string, unknown>) {
  const emf = numeric(values.emf, 12);
  const internalResistance = numeric(values.internalResistance, 1);
  const lineResistance = numeric(values.lineResistance, 0.5);
  const externalResistance = numeric(values.externalResistance, 10);
  const totalResistance = externalResistance + internalResistance + lineResistance;
  const current = totalResistance > 0 ? emf / totalResistance : 0;
  const usefulPower = current ** 2 * externalResistance;
  const totalPower = current * emf;
  const efficiency = totalPower > 0 ? (usefulPower / totalPower) * 100 : 0;
  const chartData = Array.from({ length: 18 }, (_, index) => {
    const ratio = 0.2 + index * 0.4;
    const r = Math.max(internalResistance + lineResistance, 0.01);
    const eta = (ratio * r) / (ratio * r + r);
    return { ratio: round(ratio, 2), efficiency: round(eta * 100, 2) };
  });

  return buildResult(
    { current: round(current, 4), usefulPower: round(usefulPower, 4), totalPower: round(totalPower, 4), efficiency: round(efficiency, 2), totalResistance: round(totalResistance, 3) },
    [
      {
        "R (Ω)": round(externalResistance, 3),
        "r (Ω)": round(internalResistance, 3),
        "R0 (Ω)": round(lineResistance, 3),
        "I (A)": round(current, 4),
        "Pfoy (W)": round(usefulPower, 4),
        "Pto‘la (W)": round(totalPower, 4),
        "η (%)": round(efficiency, 2),
      },
    ],
    [
      emf <= 0 ? "EYuK musbat bo‘lishi kerak." : "",
      externalResistance <= 0 ? "Tashqi qarshilik musbat bo‘lishi kerak." : "",
      internalResistance < 0 || lineResistance < 0 ? "Ichki va etalon qarshilik manfiy bo‘la olmaydi." : "",
    ].filter(Boolean),
    chartData,
    `Tashqi qarshilik ortganda FIK oshadi; joriy holatda η = ${round(efficiency, 2)}%.`,
  );
}
