import { useState, useRef } from 'react'
import { parseCSV } from './utils/parseCSV'
import { findLongestPair, type LongestPairResult } from './utils/findLongestPair'
import './App.css'

function App() {
  const [result, setResult] = useState<LongestPairResult | null>(null)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFileChange(ev: React.ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0]
    setError('')
    setResult(null)
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const text = (event.target?.result ?? '') as string
        const rows = parseCSV(text)
        if (rows.length === 0) {
          setError('File is empty or invalid.')
          return
        }
        const out = findLongestPair(rows)
        setResult(out)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to process file.')
      }
    }
    reader.onerror = () => setError('Failed to read file.')
    reader.readAsText(file)
    ev.target.value = ''
  }

  function handleSelectClick() {
    inputRef.current?.click()
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Check which pair of employees has worked together the longest</h1>
        <p>Upload a CSV file (EmpID, ProjectID, DateFrom, DateTo).</p>
      </header>

      <div className="actions">
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileChange}
          className="file-input"
          aria-label="Select CSV file"
        />
        <button type="button" onClick={handleSelectClick} className="btn">
          Select CSV file
        </button>
      </div>

      {error && <div className="message error">{error}</div>}

      {result && (
        <section className="result">
          {result.overlapMessage && result.pair && (
            <p className="summary">
              Employee {result.pair[0]} and Employee {result.pair[1]} have worked together the longest on project{' '}
              {result.overlapMessage.projectId} for {result.overlapMessage.days} days.
            </p>
          )}
          {result.pair && result.rows.length > 0 && !result.overlapMessage && (
            <p className="summary">
              Employee {result.pair[0]} and Employee {result.pair[1]} have worked on common projects but not at the same time.
            </p>
          )}
          {!result.pair && <p className="summary">No overlapping pairs found.</p>}
          {result.pair && result.rows.length > 0 && (
            <div className="table-wrap">
              <table className="datagrid">
                <thead>
                  <tr>
                    <th>Employee ID #1</th>
                    <th>Employee ID #2</th>
                    <th>Project ID</th>
                    <th>Days worked</th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row, i) => (
                    <tr key={i}>
                      <td>{row.empId1}</td>
                      <td>{row.empId2}</td>
                      <td>{row.projectId}</td>
                      <td>{row.days}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export default App
