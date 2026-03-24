export default function AlertBanner({ text }) {
  if (!text) return null
  return <div className="banner">{text}</div>
}
