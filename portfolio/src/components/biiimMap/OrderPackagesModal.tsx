"use client";

import { useEffect, useState } from "react";
import { kindLabel, type Package, type StepKind } from "./data";
import { Modal, SlotBadge, StepBand } from "./Modal";
import { Icon, IconBtn } from "./ui";

type Field = "length" | "width" | "height" | "weight";
const FIELDS: { key: Field; label: string; unit: string }[] = [
  { key: "length", label: "Longueur (cm)", unit: "cm" },
  { key: "width", label: "Largeur (cm)", unit: "cm" },
  { key: "height", label: "Hauteur (cm)", unit: "cm" },
  { key: "weight", label: "Poids (kg)", unit: "kg" },
];

type Row = Package & { deleted: boolean };

// The packages of a step, editable (the app's OrderPackagesModal): the step
// on top with ‹ n/N › to go through the tour's steps (← / → too, outside the
// fields), then a row per package with its dimensions and weight. A changed
// row gets a pencil (hovering it shows the values it had, blinking), a
// removed one is struck through until restored. Nothing is saved for real:
// onSave gets the packages as edited.
export function OrderPackagesModal({
  packages,
  step,
  stepIndex = -1,
  stepCount = 0,
  onPrev,
  onNext,
  onClose,
  onSave,
}: {
  packages: Package[];
  step?: {
    name: string;
    address: string;
    kind: StepKind;
    slot?: string;
    eta?: string;
    done?: boolean;
    doneAt?: string;
  };
  stepIndex?: number;
  stepCount?: number;
  onPrev?: () => void;
  onNext?: () => void;
  onClose: () => void;
  onSave: (packages: Package[]) => void;
}) {
  const [rows, setRows] = useState<Row[]>(() => packages.map((p) => ({ ...p, deleted: false })));
  const [hovered, setHovered] = useState<number | null>(null);
  const [tried, setTried] = useState(false);
  // Going to another step brings its own packages.
  const [source, setSource] = useState(packages);
  if (source !== packages) {
    setSource(packages);
    setRows(packages.map((p) => ({ ...p, deleted: false })));
    setHovered(null);
    setTried(false);
  }

  const canPrev = !!step && stepIndex > 0;
  const canNext = !!step && stepIndex >= 0 && stepIndex < stepCount - 1;

  useEffect(() => {
    if (!step) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      // In a field the arrows move the caret.
      const el = e.target as HTMLElement | null;
      if (el && (/^(input|textarea|select)$/i.test(el.tagName) || el.isContentEditable)) return;
      if (e.key === "ArrowLeft" && canPrev) {
        e.preventDefault();
        onPrev?.();
      } else if (e.key === "ArrowRight" && canNext) {
        e.preventDefault();
        onNext?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, canPrev, canNext, onPrev, onNext]);

  const changed = (i: number, f: Field) => rows[i][f] !== packages[i][f];
  const modified = (i: number) => !rows[i].deleted && FIELDS.some((f) => changed(i, f.key));
  const invalid = (r: Row, f: Field) => !r.deleted && !(r[f] > 0);

  const set = (i: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const save = () => {
    setTried(true);
    if (rows.some((r) => FIELDS.some((f) => invalid(r, f.key)))) return;
    onSave(
      rows
        .filter((r) => !r.deleted)
        .map(({ id, name, reference, length, width, height, weight }) => ({ id, name, reference, length, width, height, weight })),
    );
  };

  const time =
    step &&
    (step.done && step.doneAt ? (
      <span className="flex-shrink-0 rounded-[8px] bg-[rgba(34,197,94,0.14)] px-1.5 py-1 text-[11px] font-semibold tracking-[-0.2px] text-[#4ade80]">
        {step.doneAt}
      </span>
    ) : (
      <div className="flex flex-shrink-0 flex-col items-end gap-0.5">
        {step.slot && <SlotBadge>{step.slot}</SlotBadge>}
        {step.eta && (
          <span className="mt-1 flex items-center gap-1 px-[3px] text-[12px] font-semibold whitespace-nowrap text-neutraldark-600">
            <Icon name="bolt_boost" size={14} />
            {step.eta}
          </span>
        )}
      </div>
    ));

  return (
    <Modal
      title={`${rows.length} Colis`}
      width="max-w-[756px]"
      submitText="Sauvegarder"
      onClose={onClose}
      onSubmit={save}
    >
      {step && (
        <StepBand
          kindIcon={step.kind === "picking" ? "activity_loading" : "activity_unloading"}
          kindLabel={kindLabel(step.kind)}
          name={step.name}
          address={step.address}
          time={<div className="pr-5">{time}</div>}
          aside={
            <div className="flex flex-shrink-0 items-center gap-1 rounded-[12px] border border-borderdark-900 bg-inputdark-900 p-1 shadow-md">
              <IconBtn icon="chevron_backward" tooltip="Précédent" tooltipPosition="top" rounded={false} disabled={!canPrev} onClick={onPrev} />
              <span className="min-w-[36px] text-center text-[12px] font-semibold text-neutraldark-900">
                {stepIndex + 1}/{stepCount}
              </span>
              <IconBtn icon="chevron_forward" tooltip="Suivant" tooltipPosition="top" rounded={false} disabled={!canNext} onClick={onNext} />
            </div>
          }
        />
      )}

      <div className="max-h-[min(60vh,420px)] overflow-y-auto">
        {rows.length === 0 ? (
          <span className="flex flex-col items-center justify-center gap-2 py-8 text-[13px] font-semibold tracking-[-0.2px] text-neutraldark-600">
            <Icon name="package" size={24} className="opacity-40" />
            {!step ? "Aucun résultat" : step.kind === "picking" ? "Aucun colis à enlever" : "Aucun colis à livrer"}
          </span>
        ) : (
          <div className="flex flex-col gap-1 pr-2 pl-6">
            {/* Column titles, lined up on the fields */}
            <div className="mb-1 flex w-full min-w-0 items-center gap-3 border-b border-borderdark-800 pb-3 text-[11px] font-semibold tracking-[-0.2px] whitespace-nowrap text-neutraldark-500">
              <span className="w-[120px] min-w-[120px]">Colis</span>
              <div className="flex flex-1 items-center gap-1">
                {FIELDS.map((f, j) => (
                  <span key={f.key} className={`min-w-0 flex-1 ${j === 3 ? "ml-[10px]" : ""}`}>
                    {f.label}
                  </span>
                ))}
              </div>
              <span className="w-8" />
            </div>

            {rows.map((r, i) => (
              <div key={r.id} className="relative flex items-center gap-3 py-2">
                {r.deleted ? (
                  <span className="biiim-status-marker absolute top-1/2 -left-5 z-10 flex text-neutraldark-900 opacity-40">
                    <Icon name="delete" size={14} />
                  </span>
                ) : (
                  modified(i) && (
                    <span
                      className="biiim-status-marker absolute top-1/2 -left-5 z-10 flex text-neutraldark-900"
                      onMouseEnter={() => setHovered(i)}
                      onMouseLeave={() => setHovered(null)}
                    >
                      <Icon name="edit" size={14} />
                    </span>
                  )
                )}
                <div className={`flex min-w-0 flex-1 items-center gap-3 transition-opacity duration-200 ${r.deleted ? "opacity-40" : ""}`}>
                  <span
                    className={`w-[120px] min-w-[120px] truncate text-[13px] font-semibold tracking-[-0.2px] text-neutraldark-900 ${r.deleted ? "line-through" : ""}`}
                  >
                    {r.name} {r.reference ? `(${r.reference})` : ""} *
                  </span>
                  <div className="flex min-w-0 flex-1 items-center gap-1">
                    {FIELDS.map((f, j) => {
                      // While the pencil is hovered, changed fields show
                      // what they were, blinking.
                      const preview = hovered === i && changed(i, f.key);
                      return (
                        <div key={f.key} className="flex min-w-0 flex-1 items-center">
                          {j === 3 && <span className="mx-1 h-3 w-[2px] bg-borderdark-900" />}
                          <NumberField
                            value={preview ? packages[i][f.key] : r[f.key]}
                            unit={f.unit}
                            disabled={r.deleted}
                            error={tried && invalid(r, f.key)}
                            pulse={preview}
                            onChange={(v) => set(i, { [f.key]: v })}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
                {r.deleted ? (
                  <IconBtn
                    icon="restore"
                    tooltip="Restaurer"
                    tooltipPosition="top"
                    kind="solid-primary"
                    size="md"
                    rounded={false}
                    onClick={() => set(i, { deleted: false })}
                  />
                ) : (
                  <IconBtn
                    icon="delete"
                    tooltip="Retirer"
                    tooltipPosition="top"
                    kind="flat-destructive"
                    size="md"
                    rounded={false}
                    onClick={() => set(i, { deleted: true })}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}

// CustomInput with its unit appended.
function NumberField({
  value,
  unit,
  disabled,
  error,
  pulse,
  onChange,
}: {
  value: number;
  unit: string;
  disabled: boolean;
  error: boolean;
  pulse: boolean;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex min-w-0 flex-1 items-center">
      <input
        type="number"
        step={0.1}
        min={0.1}
        required
        disabled={disabled}
        value={Number.isNaN(value) ? "" : value}
        onChange={(e) => onChange(e.target.value === "" ? NaN : Number(e.target.value))}
        className={`h-9 w-full min-w-0 rounded-l-lg border-[0.5px] px-3 text-[13px] font-medium tracking-[-0.3px] shadow-lg [appearance:textfield] focus:ring-2 focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${error ? "border-red-500 focus:ring-red-900" : "border-borderdark-900 focus:ring-borderdark-900"} ${disabled ? "bg-neutraldark-100/70 text-neutraldark-400" : "bg-inputdark-900 text-neutraldark-900"} ${pulse ? "biiim-input-pulse" : ""}`}
      />
      <span className="flex h-9 flex-shrink-0 items-center justify-center rounded-r-lg px-2 border-[0.5px] border-l-0 border-borderdark-900 bg-containerdark-900 text-[13px] font-medium tracking-[-0.2px] text-neutraldark-600">
        {unit}
      </span>
    </div>
  );
}
