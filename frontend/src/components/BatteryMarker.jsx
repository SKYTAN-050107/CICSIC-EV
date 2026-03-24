export default function BatteryMarker({ cellId, soh }) {
  const cls = soh > 0.9 ? 'ok' : soh > 0.8 ? 'warn' : 'bad'
  return <span className={`marker ${cls}`}>{cellId} ({soh})</span>
}
