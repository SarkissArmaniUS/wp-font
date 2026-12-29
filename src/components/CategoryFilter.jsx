export default function CategoryFilter({ categories, activeId, onChange }) {
  return (
    <div className="chips" role="group" aria-label="Categories">
      <button className={`chip ${!activeId ? 'chip--on' : ''}`} onClick={() => onChange(0)}>
        All
      </button>
      {categories.map((c) => (
        <button
          key={c.id}
          className={`chip ${activeId === c.id ? 'chip--on' : ''}`}
          onClick={() => onChange(c.id)}
        >
          {c.name}
        </button>
      ))}
    </div>
  )
}
