// Table component renders structured tabular placeholders for multiple modules.
import PropTypes from 'prop-types'
import { motion } from 'framer-motion'

const Table = ({ title, description, columns, rows, actionLabel }) => (
  <motion.section
    initial={{ opacity: 0, y: 12 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.4, ease: 'easeOut' }}
    className="rounded-2xl glass-card smooth-shadow p-6"
  >
    <div className="flex items-center justify-between mb-4">
      <div>
        <h3 className="text-lg font-semibold text-[#1A1A1A]">{title}</h3>
        {description && <p className="text-sm text-[#5E5E5E]">{description}</p>}
      </div>
      {actionLabel && <span className="text-xs text-[#FF8C00] font-medium">{actionLabel}</span>}
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm text-[#5E5E5E]">
        <thead>
          <tr className="text-xs uppercase text-[#5E5E5E]/80 bg-[#FFF1DF]">
            {columns.map((column) => (
              <th key={column.key} className="py-3 pr-4">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={`${row.id || row[columns[0].key]}-${index}`}
              className={`${index % 2 === 0 ? 'bg-white' : 'bg-[#FFEBD3]'} border-t border-[#F2D7C9] hover:bg-[#FFEBD3]`}
            >
              {columns.map((column) => (
                <td key={column.key} className="py-3 pr-4 text-[#1A1A1A]">
                  {row[column.key] ?? '--'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </motion.section>
)

Table.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    }),
  ).isRequired,
  rows: PropTypes.arrayOf(PropTypes.object).isRequired,
  actionLabel: PropTypes.string,
}

export default Table
