export default function StatCard({ label, value, tone }) {
  return (
    <div className={`stat-card ${tone || ''}`}>
      <div className="rotulo">{label}</div>
      <div className="valor">{value}</div>
    </div>
  );
}
