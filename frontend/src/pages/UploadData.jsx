import { useState } from 'react'
import { gateway } from '../api/gateway'

export default function UploadData() {
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)

  const upload = async () => {
    if (!file) return
    const res = await gateway.uploadCsv(file)
    setResult(res)
  }

  return (
    <main className="page">
      <h2 className="page-title">Upload Data</h2>
      <div className="toolbar">
        <input className="input" type="file" accept=".csv" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <button className="button" onClick={upload} disabled={!file}>Upload</button>
        {result && <span className={`badge ${result.__source || 'api'}`}>Source: {(result.__source || 'api').toUpperCase()}</span>}
      </div>
      {result && <div className="card mono"><pre className="mono">{JSON.stringify(result, null, 2)}</pre></div>}
    </main>
  )
}
