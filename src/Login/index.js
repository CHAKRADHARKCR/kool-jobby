import {Component} from 'react'
import Cookies from 'js-cookie'
import {Redirect} from 'react-router-dom'
import './index.css'

class Login extends Component {
  state = {
    username: '',
    password: '',
    errorMsg: '',
    showError: false,
  }

  onChangeUsername = event => this.setState({username: event.target.value})

  onChangePassword = event => this.setState({password: event.target.value})

  onSubmitLogin = async event => {
    event.preventDefault()
    const {username, password} = this.state
    const userDetails = {username, password}
    const options = {
      method: 'POST',
      body: JSON.stringify(userDetails),
    }
    const response = await fetch('https://apis.ccbp.in/login', options)
    const data = await response.json()

    if (response.ok) {
      Cookies.set('jwt_token', data.jwt_token, {expires: 30})
      const {history} = this.props
      history.replace('/')
    } else {
      this.setState({errorMsg: data.error_msg, showError: true})
    }
  }

  render() {
    const jwt = Cookies.get('jwt_token')
    if (jwt !== undefined) {
      return <Redirect to="/" />
    }
    const {username, password, errorMsg, showError} = this.state

    return (
      <div className="login-container">
        <form className="login-form" onSubmit={this.onSubmitLogin}>
          <img
            className="logo"
            src="https://assets.ccbp.in/frontend/react-js/logo-img.png"
            alt="website logo"
          />
          <div>
            <label className="label" htmlFor="un">
              USERNAME
            </label>
            <input
              className="input-field"
              type="text"
              value={username}
              onChange={this.onChangeUsername}
              placeholder="Username"
              id="un"
            />
          </div>
          <div>
            <label className="label" htmlFor="pw">
              PASSWORD
            </label>
            <input
              className="input-field"
              type="password"
              value={password}
              onChange={this.onChangePassword}
              placeholder="Password"
              id="pw"
            />
          </div>
          <button className="login-button" type="submit">
            Login
          </button>
          {showError && <p className="error-message">{errorMsg}</p>}
        </form>
      </div>
    )
  }
}

export default Login
