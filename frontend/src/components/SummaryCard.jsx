export default function SummaryCard({ label, value, onClick, isActive }) {
  return (
    <div 
      className={`card ${onClick ? 'interactive' : ''} ${isActive ? 'active' : ''}`}
      onClick={onClick}
    >
      <div className="card-title">{label}</div>
      <div className="card-value">{value}</div>
    </div>
  )
}
