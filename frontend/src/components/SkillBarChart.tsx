import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { titleCaseSkill, type SkillCount } from "@/lib/utils";

interface SkillBarChartProps {
  data: SkillCount[];
  color: string;
  /** Label used in the tooltip and for assistive tech, e.g. "analyses". */
  unitLabel?: string;
  limit?: number;
}

/** Horizontal bar chart of skill frequencies. Callers pass real, aggregated data only. */
export function SkillBarChart({ data, color, unitLabel = "analyses", limit = 8 }: SkillBarChartProps) {
  const rows = data.slice(0, limit).map((d) => ({ name: titleCaseSkill(d.skill), count: d.count }));
  const height = Math.max(180, rows.length * 38 + 24);

  return (
    <div
      role="img"
      aria-label={`Bar chart: ${rows.map((r) => `${r.name} ${r.count}`).join(", ")}`}
      style={{ height }}
      className="w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 8 }}>
          <CartesianGrid horizontal={false} stroke="#eef0f6" />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            width={110}
            tick={{ fontSize: 12, fill: "#0f172a" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "#f1f5f9" }}
            formatter={(value) => [`${value} ${unitLabel}`, "Appears in"]}
            contentStyle={{ borderRadius: 10, border: "1px solid #e6e8f0", fontSize: 12 }}
          />
          <Bar dataKey="count" fill={color} radius={[0, 6, 6, 0]} barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
