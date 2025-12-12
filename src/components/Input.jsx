// Input renders labeled form controls following the FaceVault theme.
import PropTypes from 'prop-types'

const Input = ({ label, type = 'text', placeholder = '', ...props }) => {
  return (
    <label className="block text-sm text-[#4A5568] space-y-2">
      <span>{label}</span>
      <input
        type={type}
        placeholder={placeholder}
        className="w-full rounded-lg border border-[#E2E8F0] bg-white px-4 py-3 text-[#1E1E1E] placeholder:text-[#4A5568] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/20"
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
