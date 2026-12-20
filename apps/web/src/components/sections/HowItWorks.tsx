"use client";
import { useState } from "react";
import { LampIcon, type LampState } from "@/components/ui/LampIcon";
import { BrainDump } from "@/components/sections/BrainDump";
import { DayPlanner } from "@/components/sections/DayPlanner";

const STEPS = [
  {
    n: "01",
    moment: "In class",
    title: "Dump it messy",
    body: "Type or speak raw thoughts. AI sorts tasks by subject and time — nothing saves until you confirm.",
  },
  {
    n: "02",
    moment: "Reach your room",
    title: "Arrive at your desk",
    body: "One quiet nudge via Wi-Fi, optional location, time, or one tap brings back what you planned.",
  },
  {
    n: "03",
    moment: "In focus",
    title: "Sit down & block",
    body: "Two taps start your session. The lamp glows while chosen distracting apps pause — Phone, Settings & Clock never lock.",
  },
  {
    n: "04",
    moment: "Night",
    title: "Wrap up & keep going",
    body: "Log your time, tag a guilt-free break, and update your streak with a 4:00 AM reset and quiet hours.",
  },
] as const;

const LAMP_MODES: [LampState, string][] = [
  ["studying", "Studying"],
  ["break", "On break"],
  ["paused", "Paused"],
];

export function HowItWorks() {
  const [step, setStep] = useState(0);
  const [lamp, setLamp] = useState<LampState>("studying");
  const [tool, setTool] = useState<"braindump" | "planner">("braindump");

  return (
    <section className="hiw" id="how-it-works" aria-labelledby="hiw-h">
      <div className="hiw-wrap">
        <p className="eyebrow rv">How Stilldesk works</p>
        <h2 id="hiw-h" className="sec-h rv d1">From messy class note to focused desk session.</h2>
        <p className="lead rv d2">Click through the four moments, then try the live tools below.</p>

        <div className="hiw-grid rv">
          <ol className="hiw-steps" aria-label="The four-step Stilldesk workflow">
            {STEPS.map((s, i) => (
              <li key={s.n}>
                <button
                  type="button"
                  className={`hiw-step${step === i ? " on" : ""}`}
                  aria-pressed={step === i}
                  onClick={() => setStep(i)}
                >
                  <span className="hiw-meta">
                    <span className="sn">{s.n}</span>
                    <span className="hiw-when">{s.moment}</span>
                  </span>
                  <strong>{s.title}</strong>
                  <span>{s.body}</span>
                </button>
              </li>
            ))}
          </ol>

          <div className="hiw-preview" aria-live="polite">
            <figure className={`phone hiw-phone${step === 2 ? " lit" : ""}`}>
              <span className="phone-label">Example interface · click a step on the left</span>

              <div className={`scr${step === 0 ? " on" : ""}`}>
                <p className="u-k">01 · Brain-dump in class</p>
                <div className="u-input">dbms assignment friday, physics ch3 revise, buy notebook</div>
                <div className="u-row on-static"><span className="u-chip">DBMS</span><span className="u-t">DBMS assignment</span><span className="u-m">about 45 min</span></div>
                <div className="u-row on-static"><span className="u-chip">Physics</span><span className="u-t">Revise physics, ch. 3</span><span className="u-m">about 40 min</span></div>
                <div className="u-row on-static"><span className="u-chip dashed">Unsorted</span><span className="u-t">Buy notebook</span><span className="u-m">about 15 min</span></div>
                <div className="u-btn">Confirm tasks</div>
              </div>

              <div className={`scr${step === 1 ? " on" : ""}`}>
                <p className="u-k">02 · Desk arrival</p>
                <div className="u-notif hiw-notif"><span className="mark" /><div><p className="u-n1">Stilldesk · now</p><p className="u-n2">You wrote: finish DBMS assignment.</p></div></div>
                <div className="u-card"><p className="u-big">DBMS assignment</p><p className="u-m">about 45 min · First up</p></div>
                <div className="u-chips hiw-chips"><span>Saved Wi-Fi</span><span>Location</span><span>Time</span><span className="hot">I’m at my desk</span></div>
                <div className="u-btn big">Start session</div>
              </div>

              <div className={`scr focus${step === 2 ? " on" : ""}`}>
                <p className="u-k">03 · Lamp &amp; session blocking</p>
                <LampIcon scene className="u-lampsvg" state={lamp} />
                <div className="u-seg wide" role="group" aria-label="Preview lamp state">
                  {LAMP_MODES.map(([k, label]) => (
                    <button key={k} type="button" className={lamp === k ? "sel" : ""} aria-pressed={lamp === k} onClick={() => setLamp(k)}>
                      {label}
                    </button>
                  ))}
                </div>
                <div className="hiw-block-pill">
                  <span>Distracting apps paused · 1 tap to end</span>
                </div>
              </div>

              <div className={`scr${step === 3 ? " on" : ""}`}>
                <p className="u-k">04 · Wrap up &amp; quiet hours</p>
                <div className="u-card"><p className="u-big">45 min studied</p><p className="u-m">DBMS assignment · done</p></div>
                <div className="u-chips hiw-chips"><span className="hot">Snack break</span><span>Rest</span><span>4 AM reset</span></div>
                <div className="u-card"><p className="u-t">Streak updated</p><p className="u-m">Quiet hours on · 11 PM–7 AM</p></div>
              </div>
            </figure>
          </div>
        </div>

        <div className="hiw-play rv">
          <div className="hiw-play-head">
            <div>
              <p className="bd-k">Try the interactive tools</p>
              <h3>See how capture and time-blocking feel</h3>
            </div>
            <div className="hiw-tabs" role="tablist" aria-label="Interactive product demos">
              <button type="button" role="tab" id="hiw-tab-bd" aria-selected={tool === "braindump"} aria-controls="hiw-panel" className={tool === "braindump" ? "on" : ""} onClick={() => setTool("braindump")}>
                AI Brain-dump
              </button>
              <button type="button" role="tab" id="hiw-tab-pl" aria-selected={tool === "planner"} aria-controls="hiw-panel" className={tool === "planner" ? "on" : ""} onClick={() => setTool("planner")}>
                Day Planner
              </button>
            </div>
          </div>

          <div id="hiw-panel" role="tabpanel" aria-labelledby={tool === "braindump" ? "hiw-tab-bd" : "hiw-tab-pl"}>
            {tool === "braindump" ? <BrainDump embedded /> : <DayPlanner embedded />}
          </div>
        </div>
      </div>
    </section>
  );
}
