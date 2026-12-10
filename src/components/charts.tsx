import { useState } from "react";
import type { Format } from "../domain/money";
import type { Estimate } from "../domain/types";
import { MONTHS } from "../lib/format";

// Hand-drawn SVG bar charts: no chart library, so the future embed stays small.

const W = 640;
const H = 240;
const PAD = { top: 16, right: 12, bottom: 28, left: 52 };
const innerW = W - PAD.left - PAD.right;
const innerH = H - PAD.top - PAD.bottom;

function niceStep(range: number, ticks = 4): number {
  const raw = range / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
}

function scale(min: number, max: number) {
  const step = niceStep(max - min || 1);
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const y = (v: number) => PAD.top + innerH - ((v - lo) / (hi - lo)) * innerH;
  const ticks: number[] = [];
  for (let t = lo; t <= hi + 1e-9; t += step) ticks.push(t);
  return { y, ticks };
}

function Axis({ ticks, y, format }: { ticks: number[]; y: (v: number) => number; format: (v: number) => string }) {
  return (
    <g className="chart-axis" aria-hidden="true">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className={t === 0 ? "zero" : undefined} />
          <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end">
            {format(t)}
          </text>
        </g>
      ))}
    </g>
  );
}

type Tip = { x: number; y: number; text: string } | null;

function Tooltip({ tip }: { tip: Tip }) {
  if (!tip) return null;
  const width = tip.text.length * 6.6 + 16;
  const x = Math.min(Math.max(tip.x - width / 2, 0), W - width);
  return (
    <g className="chart-tip" pointerEvents="none">
      <rect x={x} y={Math.max(tip.y - 30, 0)} width={width} height={22} rx={6} />
      <text x={x + width / 2} y={Math.max(tip.y - 30, 0) + 15} textAnchor="middle">
        {tip.text}
      </text>
    </g>
  );
}

export function BillChart({ estimate, format }: { estimate: Estimate; format: Format }) {
  const { money } = format;
  const [tip, setTip] = useState<Tip>(null);
  const m = estimate.monthly;
  const min = Math.min(0, ...m.map((x) => x.netCostAfter));
  const max = Math.max(...m.map((x) => x.billBefore));
  const { y, ticks } = scale(min, max);
  const group = innerW / 12;
  const bar = group * 0.36;
  const avgDrop = m.reduce((a, x) => a + (x.billBefore - x.netCostAfter), 0) / 12;
  const creditMonths = m.filter((x) => x.netCostAfter < 0).map((x) => MONTHS[x.month]);

  return (
    <figure className="chart">
      <figcaption>
        <span className="chart-title">Monthly bill, before and after solar</span>
        <span className="chart-takeaway">Your bill drops by about {money(avgDrop)} a month on average.</span>
      </figcaption>
      <div className="chart-scroll">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Bar chart of monthly bills before and after solar" onMouseLeave={() => setTip(null)}>
          <defs>
            <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" className="hatch-bg" />
              <line x1="0" y1="0" x2="0" y2="6" className="hatch-line" />
            </pattern>
          </defs>
          <Axis ticks={ticks} y={y} format={money} />
          {m.map((x, i) => {
            const gx = PAD.left + i * group + group / 2;
            const afterTop = Math.min(y(x.netCostAfter), y(0));
            const afterH = Math.abs(y(x.netCostAfter) - y(0));
            const after = x.netCostAfter < 0 ? `${money(-x.netCostAfter)} credit` : money(x.netCostAfter);
            return (
              <g key={i}>
                <rect
                  className="bar bar--before"
                  x={gx - bar - 1}
                  y={y(x.billBefore)}
                  width={bar}
                  height={y(0) - y(x.billBefore)}
                  tabIndex={0}
                  onMouseEnter={() => setTip({ x: gx, y: y(x.billBefore), text: `${MONTHS[i]} now: ${money(x.billBefore)}` })}
                  onFocus={() => setTip({ x: gx, y: y(x.billBefore), text: `${MONTHS[i]} now: ${money(x.billBefore)}` })}
                >
                  <title>{`${MONTHS[i]}: bill now ${money(x.billBefore)}`}</title>
                </rect>
                <rect
                  className="bar bar--after"
                  x={gx + 1}
                  y={afterTop}
                  width={bar}
                  height={Math.max(afterH, 1)}
                  tabIndex={0}
                  onMouseEnter={() => setTip({ x: gx, y: afterTop, text: `${MONTHS[i]} with solar: ${after}` })}
                  onFocus={() => setTip({ x: gx, y: afterTop, text: `${MONTHS[i]} with solar: ${after}` })}
                >
                  <title>{`${MONTHS[i]}: with solar ${after}`}</title>
                </rect>
                <text className="chart-label" x={gx} y={H - 8} textAnchor="middle" aria-hidden="true">
                  {MONTHS[i]}
                </text>
              </g>
            );
          })}
          <Tooltip tip={tip} />
        </svg>
      </div>
      <div className="chart-legend" aria-hidden="true">
        <span><i className="swatch swatch--before" /> Bill now</span>
        <span><i className="swatch swatch--after" /> With solar, after export credit</span>
        {creditMonths.length > 0 && <span className="muted">Below {money(0)} is a credit</span>}
      </div>
      <p className="sr-only">
        {m.map((x) => `${MONTHS[x.month]}: ${money(x.billBefore)} now, ${money(x.netCostAfter)} with solar.`).join(" ")}
      </p>
    </figure>
  );
}

export function PaybackChart({ estimate, format }: { estimate: Estimate; format: Format }) {
  const { money, moneyRough } = format;
  const [tip, setTip] = useState<Tip>(null);
  const { yearly, cost, payback } = estimate;
  const max = Math.max(cost.mid, ...yearly.map((y) => y.cumulativeSavings));
  const min = Math.min(0, ...yearly.map((y) => y.cumulativeSavings));
  const { y, ticks } = scale(min, max);
  const step = innerW / yearly.length;
  const bar = step * 0.7;
  const paybackYear = payback.kind === "years" ? payback.years : null;
  const takeaway =
    payback.kind === "years"
      ? `Your savings pass the ${moneyRough(cost.mid)} cost in year ${payback.years}.`
      : payback.kind === "beyond-25"
        ? "Doesn't pay back within 25 years."
        : "No savings with these inputs.";

  return (
    <figure className="chart">
      <figcaption>
        <span className="chart-title">Payback over 25 years</span>
        <span className="chart-takeaway">{takeaway}</span>
      </figcaption>
      <div className="chart-scroll">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Bar chart of cumulative savings against the installed cost" onMouseLeave={() => setTip(null)}>
          <Axis ticks={ticks} y={y} format={(v) => (Math.abs(v) >= 1000 ? format.moneyCompact(v) : money(v))} />
          {yearly.map((yr, i) => {
            const x = PAD.left + i * step + (step - bar) / 2;
            const top = Math.min(y(yr.cumulativeSavings), y(0));
            const text = `Year ${yr.year}: ${money(yr.cumulativeSavings)} saved`;
            const paidOff = paybackYear !== null && yr.year >= paybackYear;
            return (
              <g key={yr.year}>
                <rect
                  className={`bar ${paidOff ? "bar--after-solid" : "bar--before"}${yr.year === paybackYear ? " bar--payback" : ""}`}
                  x={x}
                  y={top}
                  width={bar}
                  height={Math.max(Math.abs(y(yr.cumulativeSavings) - y(0)), 1)}
                  tabIndex={0}
                  onMouseEnter={() => setTip({ x: x + bar / 2, y: top, text })}
                  onFocus={() => setTip({ x: x + bar / 2, y: top, text })}
                >
                  <title>{text}</title>
                </rect>
                {(yr.year === 1 || yr.year % 5 === 0) && (
                  <text className="chart-label" x={x + bar / 2} y={H - 8} textAnchor="middle" aria-hidden="true">
                    {yr.year}
                  </text>
                )}
              </g>
            );
          })}
          <line className="cost-line" x1={PAD.left} x2={W - PAD.right} y1={y(cost.mid)} y2={y(cost.mid)} />
          <text className="cost-label" x={PAD.left + 6} y={y(cost.mid) - 6}>
            Installed cost {moneyRough(cost.mid)}
          </text>
          {paybackYear !== null && (
            <text className="payback-label" x={PAD.left + (paybackYear - 0.5) * step} y={y(yearly[paybackYear - 1].cumulativeSavings) - 8} textAnchor="middle">
              Paid back
            </text>
          )}
          <Tooltip tip={tip} />
        </svg>
      </div>
      <div className="chart-legend" aria-hidden="true">
        <span><i className="swatch swatch--before" /> Savings so far</span>
        <span><i className="swatch swatch--solid" /> After payback</span>
        <span><i className="swatch swatch--line" /> Installed cost (midpoint)</span>
      </div>
      <p className="sr-only">
        {takeaway} After 25 years you'd have saved {money(yearly[yearly.length - 1].cumulativeSavings)} against a cost of about {money(cost.mid)}.
      </p>
    </figure>
  );
}
