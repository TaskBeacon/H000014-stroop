# H000014 Stroop

Browser implementation of [the desktop Stroop task](https://github.com/TaskBeacon/T000014-stroop) for the shared psyflow-web runner.

The formal session contains three blocks of 60 trials with 15 presentations of each condition per block. Respond to the ink color regardless of word meaning. F means red and J means green. Ink and character meaning match on congruent trials. Press Space after the recorded instructions, at block breaks and on the final screen.

Each trial presents fixation for 0.5 seconds, the target until a response or 2 seconds, feedback for 0.5 seconds, then a blank interval of 0.8–1.2 seconds. The response deadline includes no feedback time. Block accuracy includes timeouts as errors.

The reduced export contains 180 target rows. Instruction, countdown, break and exit screens are excluded. Rows include trial, block and participant identifiers, mode, condition, congruency, correct key, actual key, RT in seconds, timeout status and outcome. Timeout RT is missing. The response event codes are 30 and 31, with code 32 reserved for a timeout. Feedback uses 51, 52 and 53 for correct, incorrect and missing responses respectively.

## Running locally

From a psyflow-web checkout with this task registered, run `npm install` followed by `npm run dev`. Open [the task](http://127.0.0.1:4173/?task=H000014-stroop). The runner preloads the supplied MP3 before registration. A user gesture enables playback.

Use `config/config.yaml` for the formal protocol and `tests/stroop.test.ts` for the regression suite. Browser event codes are software markers. Check device timing and screen geometry before collecting data.

## Instruction recording

The bundled Mandarin narration was synthesized locally with Microsoft Huihui Desktop. It identifies the **ink color** rule, F for red and J for green. Earlier copies contained the Flanker arrow directions. Check which instruction was actually presented before combining historical data.
