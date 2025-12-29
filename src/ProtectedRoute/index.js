import Cookies from 'js-cookie'
import {Redirect, Route} from 'react-router-dom'
import './index.css'

const ProtectedRoute = ({component: Component, render, ...rest}) => {
  const jwt = Cookies.get('jwt_token')
  return (
    <Route
      {...rest}
      render={props => {
        if (jwt !== undefined) {
          if (render) {
            return render(props)
          }
          return <Component {...props} />
        }
        return <Redirect to="/login" />
      }}
    />
  )
}

export default ProtectedRoute
