// One header for every inner page so they all look and align the same.
export default function PageHeader({ eyebrow, title, children }) {
  return (
    <header style={{ marginBottom: 48 }}>
      <span className="eyebrow">{eyebrow}</span>
      <h1 className="display h1">{title}</h1>
      {children && (
        <p className="lead" style={{ marginTop: 18 }}>
          {children}
        </p>
      )}
    </header>
  );
}
