// Button renders FaceVault themed buttons with subtle rounded styling.
import PropTypes from 'prop-types'

const variants = {
  primary:
    'bg-[#FF8C00] text-white hover:bg-[#E67A00] focus:ring-2 focus:ring-[#FF8C00]/20 shadow-sm transition-all duration-300',
  secondary:
    'bg-white text-[#1A1A1A] border border-[#F2D7C9] hover:bg-[#FFF7ED] shadow-sm transition-all duration-300',
  ghost:
    'bg-transparent text-[#5E5E5E] hover:text-[#FF8C00] hover:bg-[#FFF7ED]/50 transition-all duration-300',
}

const Button = ({ children, variant = 'primary', className = '', ...props }) => (
  <button
    className={`rounded-xl px-6 py-3 font-semibold transition-all duration-300 ${
      variants[variant] || variants.primary
    } ${className}`}
    {...props}
  >
    {children}
  </button>
)

Button.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(['primary', 'secondary', 'ghost']),
  className: PropTypes.string,
}

export default Button
