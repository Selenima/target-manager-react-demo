import { useState, useEffect } from "react";
import { Trash2, CheckCircle2, Circle, Target } from "lucide-react";

type Goal = {
  id: number; // уникальный идентификатор
  title: string; // название цели
  deadline: string; // дата дедлайна в формате YYYY-MM-DD
  done: boolean; // выполнена ли цель
};

const MOCK_GOALS: Goal[] = [
  { id: 1, title: "Прочитать книгу", deadline: "2026-06-30", done: false },
  { id: 2, title: "Пробежать 5 км", deadline: "2026-05-01", done: false },
  { id: 3, title: "Выучить английский", deadline: "2026-06-10", done: true },
  { id: 4, title: "Сделать проект", deadline: "2026-06-20", done: false },
];

type FilterType = "all" | "done" | "overdue";

function isOverdue(goal: Goal): boolean {
  const today = new Date().toISOString().split("T")[0]; // "2026-06-17"
  return !goal.done && goal.deadline < today;
}


type GoalFormProps = {
  onAdd: (title: string, deadline: string) => void;
};

function GoalForm({ onAdd }: GoalFormProps) {
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); // отменяем перезагрузку страницы

    // простая валидация оба поля обязательны
    if (!title.trim() || !deadline) return;

    onAdd(title.trim(), deadline); // передаём данные в App
    setTitle(""); // сбрасываем поля формы
    setDeadline("");
  }

  return (
    <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-6 shadow-sm border border-border">
      <h2 className="text-lg font-semibold text-foreground mb-4">Добавить цель</h2>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Название цели..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-input-background
                     text-foreground placeholder:text-muted-foreground
                     focus:outline-none focus:ring-2 focus:ring-ring/50"
        />

        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-border bg-input-background
                     text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
        />

        <button
          type="submit"
          className="px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-medium
                     hover:opacity-90 active:scale-95 transition-all duration-150 whitespace-nowrap"
        >
          + Добавить
        </button>
      </div>
    </form>
  );
}


type GoalFilterProps = {
  filter: FilterType;
  onFilterChange: (f: FilterType) => void;
  total: number;
  doneCount: number;
};

function GoalFilter({ filter, onFilterChange, total, doneCount }: GoalFilterProps) {
  // Кнопки фильтра - массив объектов для удобства рендеринга
  const buttons: { id: FilterType; label: string }[] = [
    { id: "all",     label: "Все" },
    { id: "done",    label: "Выполненные" },
    { id: "overdue", label: "Просроченные" },
  ];

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex gap-2 flex-wrap">
        {buttons.map((btn) => (
          <button
            key={btn.id}
            onClick={() => onFilterChange(btn.id)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-150
              ${filter === btn.id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-card text-muted-foreground border border-border hover:border-primary/50 hover:text-foreground"
              }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <p className="text-sm text-muted-foreground whitespace-nowrap">
        Выполнено{" "}
        <span className="font-semibold text-primary">{doneCount}</span>
        {" "}из{" "}
        <span className="font-semibold text-foreground">{total}</span>
      </p>
    </div>
  );
}

type GoalItemProps = {
  goal: Goal;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
};

function GoalItem({ goal, onToggle, onDelete }: GoalItemProps) {
  const overdue = isOverdue(goal);

  return (
    <div
      className={`
        flex items-center gap-4 p-4 rounded-xl border transition-all duration-200
        ${overdue
          ? "bg-red-50 border-red-200" // просрочена - красный фон
          : goal.done
            ? "bg-green-50 border-green-200" // выполнена - зелёный фон
            : "bg-card border-border" // обычная цель
        }
      `}
    >
      <button
        onClick={() => onToggle(goal.id)}
        className="shrink-0 transition-transform duration-150 hover:scale-110 active:scale-95"
        aria-label={goal.done ? "Отметить невыполненной" : "Отметить выполненной"}
      >
        {goal.done
          ? <CheckCircle2 className="w-6 h-6 text-green-500" />
          : <Circle className="w-6 h-6 text-muted-foreground hover:text-primary" />
        }
      </button>

      {/* Текст цели и дедлайн */}
      <div className="flex-1 min-w-0">
        <p className={`font-medium truncate ${goal.done ? "line-through text-muted-foreground" : "text-foreground"}`}>
          {goal.title}
        </p>
        <p className={`text-sm mt-0.5 ${overdue ? "text-red-500 font-medium" : "text-muted-foreground"}`}>
          {overdue ? "⚠ Просрочено: " : "Дедлайн: "}
          {new Date(goal.deadline + "T00:00:00").toLocaleDateString("ru-RU", {
            day: "numeric", month: "long", year: "numeric"
          })}
        </p>
      </div>

      <button
        onClick={() => onDelete(goal.id)}
        className="shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50
                   transition-colors duration-150"
        aria-label="Удалить цель"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}


export default function App() {
  // инициализируем из localStorage а если там пусто - берём моки
  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem("goals");
    return saved ? JSON.parse(saved) : MOCK_GOALS;
  });

  const [filter, setFilter] = useState<FilterType>("all");

  // сохраняем цели в localStorage при каждом изменении
  useEffect(() => {
    localStorage.setItem("goals", JSON.stringify(goals));
  }, [goals]);

  function handleAdd(title: string, deadline: string) {
    const newGoal: Goal = {
      id: Date.now(), //используем timestamp как уникальный id
      title,
      deadline,
      done: false,
    };
    setGoals((prev) => [newGoal, ...prev]);
  }

  function handleToggle(id: number) {
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, done: !g.done } : g))
    );
  }

  function handleDelete(id: number) {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }

  const filteredGoals = goals.filter((g) => {
    if (filter === "done")    return g.done;
    if (filter === "overdue") return isOverdue(g);
    return true;
  });

  const doneCount = goals.filter((g) => g.done).length;

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">

        <header className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-sm">
            <Target className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Планировщик целей</h1>
            <p className="text-sm text-muted-foreground">Ставь цели - достигай результатов</p>
          </div>
        </header>

        <GoalForm onAdd={handleAdd} />

        <GoalFilter
          filter={filter}
          onFilterChange={setFilter}
          total={goals.length}
          doneCount={doneCount}
        />

        <div className="space-y-3">
          {filteredGoals.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-4xl mb-3">🎯</p>
              <p className="font-medium">Нет целей для отображения</p>
              <p className="text-sm mt-1">Добавьте первую цель выше</p>
            </div>
          ) : (
            filteredGoals.map((goal) => (
              <GoalItem
                key={goal.id}
                goal={goal}
                onToggle={handleToggle}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>

      </div>
    </div>
  );
}
