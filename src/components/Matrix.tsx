import type { ReactNode } from 'react'

type MatrixProps = {
  values: ReactNode[][]
  rowLabel?: ReactNode
  colLabel?: ReactNode
  rowNames?: ReactNode[]
  colNames?: ReactNode[]
}

export function Matrix({ values, rowLabel, colLabel, rowNames, colNames }: MatrixProps) {
  const columns = Math.max(...values.map(row => row.length), 0)
  if (!values.length || !columns) return null

  const hasRowLabel = rowLabel !== undefined && rowLabel !== null && rowLabel !== false
  const hasColLabel = colLabel !== undefined && colLabel !== null && colLabel !== false
  const hasRowNames = Boolean(rowNames?.length)
  const hasColNames = Boolean(colNames?.length)
  const hasAnyLabel = hasRowLabel || hasColLabel || hasRowNames || hasColNames

  if (!hasAnyLabel) {
    return (
      <div className="matrix-bracket font-serif italic">
        <div className="grid gap-x-5 gap-y-2" style={{ gridTemplateColumns: `repeat(${columns}, minmax(1.5rem, auto))` }}>
          {values.flatMap((row, rowIndex) =>
            Array.from({ length: columns }, (_, columnIndex) => (
              <div key={`${rowIndex}-${columnIndex}`} className="text-right">
                {row[columnIndex] ?? ''}
              </div>
            )),
          )}
        </div>
      </div>
    )
  }

  const rowLabelCol = 1
  const rowNamesCol = (hasRowLabel ? 1 : 0) + 1
  const startCol = (hasRowLabel ? 1 : 0) + (hasRowNames ? 1 : 0) + 1

  const colLabelRow = 1
  const colNamesRow = (hasColLabel ? 1 : 0) + 1
  const startRow = (hasColLabel ? 1 : 0) + (hasColNames ? 1 : 0) + 1

  const templateCols = [
    ...(hasRowLabel ? ['auto'] : []),
    ...(hasRowNames ? ['auto'] : []),
    `repeat(${columns}, minmax(1.5rem, auto))`,
  ].join(' ')

  return (
    <div
      className="inline-grid items-center gap-x-4 gap-y-2 font-serif italic"
      style={{
        gridTemplateColumns: templateCols,
        paddingLeft: hasRowLabel || hasRowNames ? undefined : '10px',
        paddingRight: '10px',
      }}
    >
      {hasColLabel && (
        <div
          className="text-center font-sans text-xs font-semibold not-italic uppercase tracking-wider text-slate-500"
          style={{ gridColumn: `${startCol} / span ${columns}`, gridRow: colLabelRow }}
        >
          {colLabel}
        </div>
      )}

      {hasRowLabel && (
        <div
          className="flex items-center justify-center font-sans text-xs font-semibold not-italic uppercase tracking-wider text-slate-500"
          style={{
            gridColumn: rowLabelCol,
            gridRow: `${startRow} / span ${values.length}`,
            writingMode: 'vertical-rl',
            transform: 'rotate(180deg)',
          }}
        >
          {rowLabel}
        </div>
      )}

      {hasColNames &&
        Array.from({ length: columns }, (_, columnIndex) => (
          <div
            key={`col-${columnIndex}`}
            className="text-center font-sans text-xs font-medium not-italic text-slate-500"
            style={{ gridColumn: startCol + columnIndex, gridRow: colNamesRow }}
          >
            {colNames?.[columnIndex] ?? ''}
          </div>
        ))}

      {hasRowNames &&
        values.map((_, rowIndex) => (
          <div
            key={`row-${rowIndex}`}
            className="pr-2 text-right font-sans text-xs font-medium not-italic text-slate-500"
            style={{ gridColumn: rowNamesCol, gridRow: startRow + rowIndex }}
          >
            {rowNames?.[rowIndex] ?? ''}
          </div>
        ))}

      <div
        aria-hidden="true"
        className="matrix-bracket pointer-events-none self-stretch"
        style={{
          gridColumn: `${startCol} / span ${columns}`,
          gridRow: `${startRow} / span ${values.length}`,
          margin: '0 -10px',
        }}
      />

      {values.flatMap((row, rowIndex) =>
        Array.from({ length: columns }, (_, columnIndex) => (
          <div
            key={`${rowIndex}-${columnIndex}`}
            className="text-right"
            style={{ gridColumn: startCol + columnIndex, gridRow: startRow + rowIndex }}
          >
            {row[columnIndex] ?? ''}
          </div>
        )),
      )}
    </div>
  )
}

type VectorProps = {
  values: ReactNode[]
}

export function Arw({ chr }: { chr: ReactNode }) {
  return (<span className='inline relative font-serif italic'>{chr} <span className='absolute top-0 left-1/4 -translate-y-4'>→</span></span>)
}
export function Sym({ chr }: { chr: ReactNode }) {
  return (<span className='inline relative font-serif italic'>{chr}</span>)
}
export function Vector({ values }: VectorProps) {
  if (!values.length) return null

  return (
    <div className="matrix-bracket font-serif italic">
      <div className="flex flex-col gap-y-2 text-right">
        {values.map((value, index) => <div key={index}>{value}</div>)}
      </div>
    </div>
  )
}
