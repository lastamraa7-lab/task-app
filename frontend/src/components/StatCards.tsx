import type { Stats } from "../types";

export default function StatCards({ stats }: { stats: Stats }) {
  const items = [
    { label: "Нийт", value: stats.total, danger: false },
    { label: "Хийх (TODO)", value: stats.todo, danger: false },
    { label: "Хийгдэж буй", value: stats.inProgress, danger: false },
    { label: "Дууссан (DONE)", value: stats.done, danger: false },
    { label: "Хугацаа хэтэрсэн", value: stats.overdue, danger: true },
  ];
  return (
    <div className="stats">
      {items.map((i) => (
        <div key={i.label} className={`stat${i.danger ? " danger" : ""}`}>
          <span>{i.label}</span>
          <b>{i.value}</b>
        </div>
      ))}
    </div>
  );
}
