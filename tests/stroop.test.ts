import { expect, it } from "vitest";
import { BlockUnit, ExecutionRecorder, parsePsyflowConfig, StimBank, TaskSettings, TrialBuilder,
  resolveValue, type RawStageRow } from "psyflow-web";
import config from "../config/config.yaml?raw";
import { run_trial } from "../src/run_trial";
import { summarizeBlock } from "../src/utils";

const parsed = parsePsyflowConfig(config, import.meta.url);
const settings = TaskSettings.from_dict(parsed.task_config);
settings.add_subinfo({ subject_id: 999, preview_mode: "demo" });
settings.triggers = parsed.trigger_config;
const stimBank = new StimBank(parsed.stim_config);

it("balances the four conditions in each block", () => {
  for (let i = 0; i < 3; i++) {
    const block = new BlockUnit({ block_id: "block_" + i, block_idx: i, settings }).generate_conditions();
    expect(block.conditions).toHaveLength(60);
    for (const condition of settings.conditions) {
      expect(block.conditions.filter(c => c === condition)).toHaveLength(15);
    }
  }
});

it("scores every condition, including missed responses, and excludes nontrial rows", () => {
  const recorder = new ExecutionRecorder();
  let id = 0;
  for (const condition of settings.conditions) {
    const expected = condition.endsWith("_red") ? "f" : "j";
    for (const key of ["f", "j", null]) {
      const trial = new TrialBuilder({ trial_id: ++id, trial_index: id - 1, condition, block_id: "block_0" });
      run_trial(trial, condition, { settings, stimBank, block_id: "block_0", block_idx: 0 });
      const compiled = trial.build();
      recorder.ensureTrial(compiled);
      for (const unit of compiled.units) {
        const snapshot = recorder.buildSnapshot(id);
        const onset = resolveValue(unit.onset_trigger, snapshot, recorder);
        if (unit.unit_label === "stimulus") expect(onset).toBe(condition.startsWith("congruent_") ? 10 : 20);
        if (unit.unit_label === "feedback") expect(onset).toBe(!key ? 53 : expected === key ? 51 : 52);
        const state = unit.unit_label === "stimulus"
          ? { response: key, rt: key ? .3 : null, hit: expected === key } : {};
        recorder.storeStageResult(compiled, unit.unit_label, state, {} as RawStageRow, unit.export_to_reduced);
      }
      recorder.finalizeTrial(compiled);
      expect(recorder.getReducedRows()[id - 1]).toMatchObject({
        correct_key: expected, correct: key === expected, response_rt: key ? .3 : null,
        response_trigger: !key ? null : key === "f" ? 30 : 31, timeout_trigger: key ? null : 32,
        timed_out: !key, congruent: condition.startsWith("congruent_"), subject_id: "999", run_mode: "demo"
      });
    }
  }
  const rows = recorder.getReducedRows();
  expect(rows).toHaveLength(12);
  expect(summarizeBlock([...rows, { ...rows[0], phase: "countdown", correct: false }], "block_0").accuracy).toBeCloseTo(1 / 3);
});
