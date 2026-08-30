// Input renders labeled form controls following the FaceVault theme.
import PropTypes from 'prop-types'

const Input = ({ label, type = 'text', placeholder = '', ...props }) => {
  return (
    <label className="block space-y-2">
      <span className="text-[13px] font-bold text-slate-700 uppercase tracking-wide ml-1">{label}</span>
      <input
        type={type}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white/50 backdrop-blur-sm px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all duration-200 shadow-sm"
        {...props}
      />
    </label>
  )
}

Input.propTypes = {
  label: PropTypes.string.isRequired,
  type: PropTypes.string,
  placeholder: PropTypes.string,
}

export default Input
