import { useEffect, useMemo, useState } from 'react'

function App() {
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedColumn, setSelectedColumn] = useState('')
  const [columnFilter, setColumnFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 5

  const fetchUsuarios = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/usuarios')
      if (!response.ok) {
        throw new Error(`Error HTTP ${response.status}`)
      }
      const data = await response.json()
      const list = Array.isArray(data)
        ? data
        : data.usuarios || data.data || []
      setUsuarios(list)
      setSelectedColumn(list[0] ? Object.keys(list[0])[0] : '')
    } catch (err) {
      setError(err.message || 'No se pudo consultar el servicio')
      setUsuarios([])
    } finally {
      setLoading(false)
    }
  }

  const filteredUsuarios = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const columnQuery = columnFilter.trim().toLowerCase()

    return usuarios.filter(usuario => {
      const values = Object.values(usuario).map(value => String(value).toLowerCase())
      const matchesSearch = query === '' || values.some(value => value.includes(query))
      const matchesColumn =
        columnQuery === '' ||
        (selectedColumn && String(usuario[selectedColumn]).toLowerCase().includes(columnQuery))

      return matchesSearch && matchesColumn
    })
  }, [usuarios, searchQuery, selectedColumn, columnFilter])

  useEffect(() => {
    setCurrentPage(1)
  }, [usuarios, searchQuery, selectedColumn, columnFilter])

  const totalPages = Math.max(1, Math.ceil(filteredUsuarios.length / pageSize))
  const currentPageSafe = Math.min(currentPage, totalPages)
  const paginatedUsuarios = useMemo(() => {
    const start = (currentPageSafe - 1) * pageSize
    return filteredUsuarios.slice(start, start + pageSize)
  }, [filteredUsuarios, currentPageSafe])

  const columns = usuarios[0] ? Object.keys(usuarios[0]) : []

  return (
    <div className="app-shell">
      <header>
        <h1>Consulta de Usuarios</h1>
        <p>Presiona el botón para consultar el microservicio y ver los datos en una tabla.</p>
      </header>

      <section className="controls">
        <button onClick={fetchUsuarios} disabled={loading}>
          {loading ? 'Consultando...' : 'Consultar usuarios'}
        </button>
        <div className="filters">
          <label>
            Buscar:
            <input
              type="search"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar en todos los campos"
            />
          </label>
          <label>
            Filtrar columna:
            <select value={selectedColumn} onChange={e => setSelectedColumn(e.target.value)}>
              <option value="">-- seleccionar columna --</option>
              {columns.map(column => (
                <option key={column} value={column}>
                  {column}
                </option>
              ))}
            </select>
          </label>
          <label>
            Valor:
            <input
              type="search"
              value={columnFilter}
              onChange={e => setColumnFilter(e.target.value)}
              placeholder="Filtrar valor específico"
              disabled={!selectedColumn}
            />
          </label>
        </div>
      </section>

      {error && <div className="error">{error}</div>}

      <section className="table-wrapper">
        {usuarios.length === 0 ? (
          <div className="empty-state">No hay usuarios disponibles. Presiona el botón para cargar datos.</div>
        ) : (
          <>
            <table>
              <thead>
                <tr>
                  {columns.map(column => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginatedUsuarios.map((usuario, index) => (
                  <tr key={(currentPageSafe - 1) * pageSize + index}>
                    {columns.map(column => (
                      <td key={column}>{String(usuario[column] ?? '')}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="pagination">
              <button
                type="button"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPageSafe <= 1}
              >
                Anterior
              </button>
              <span className="pagination-info">
                Página {currentPageSafe} de {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPageSafe >= totalPages}
              >
                Siguiente
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  )
}

export default App
