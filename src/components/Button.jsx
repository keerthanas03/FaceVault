// Button renders FaceVault themed buttons with subtle rounded styling.
import PropTypes from 'prop-types'

const variants = {
  primary:
    'bg-orange-600 text-white hover:bg-orange-700 shadow-lg shadow-orange-200 hover:shadow-orange-300 ring-2 ring-orange-500/10 active:scale-95 transition-all duration-200',
  secondary:
    'bg-white text-slate-700 border border-slate-200/60 hover:border-orange-200 hover:bg-slate-50 shadow-sm active:scale-95 transition-all duration-200',
  ghost:
    'text-slate-500 hover:text-orange-600 hover:bg-orange-50 active:scale-95 transition-all duration-200',
  accent:
    'bg-amber-500 text-white hover:bg-amber-600 shadow-lg shadow-amber-100 hover:shadow-amber-200 active:scale-95 transition-all duration-200',
}

const Button = ({ children, variant = 'primary', className = '', ...props }) => (
  <button
    className={`rounded-xl px-6 py-3 font-semibold transition-all duration-300 ${variants[variant] || variants.primary
      } ${className}`}
    {...props}
  >
    {children}
  </button>
)

Button.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(['primary', 'secondary', 'ghost', 'accent']),
  className: PropTypes.string,
}

export default Button
