'use client'

const PageTabs = ({
  tabs,
  value,
  onChange,
}:{
  tabs: { id: string, label: string }[],
  value: string,
  onChange: (id: string) => void,
}) => (
  <div className="flex flex-wrap gap-2 border-b" style={{ borderColor: "var(--theme-elevation-250)" }}>
    {tabs.map((t) => (
      <button
        key={t.id}
        type="button"
        onClick={() => onChange(t.id)}
        className={`-mb-px px-5 py-3 text-lg font-semibold rounded-t-lg border transition-colors ${
          value === t.id
            ? "text-white"
            : "text-muted-foreground hover:text-foreground"
        }`}
        style={value === t.id
          ? { backgroundColor: "#F6A806", borderColor: "#F6A806", color: "black" }
          : { backgroundColor: "var(--theme-elevation-50)", borderColor: "var(--theme-elevation-250)" }
        }
      >
        {t.label}
      </button>
    ))}
  </div>
)

export default PageTabs
