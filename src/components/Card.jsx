// Card provides a consistent glass-like surface for sections and widgets.
import PropTypes from 'prop-types'

const Card = ({ children, className = '' }) => (
  <section
    className={`glass-card smooth-shadow p-6 ${className}`}
  >
    {children}
  </section>
)

Card.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
}

export default Card
