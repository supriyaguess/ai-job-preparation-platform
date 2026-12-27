import { useState } from "react";
import { useNavigate , Link  } from "react-router";
import { useAuth } from "../hooks/useAuth";


const Register = () => {

  const navigate = useNavigate()
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const{loading, handleRegister } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("")
    setSubmitting(true)
    try {
      await handleRegister({username, email, password})
      navigate("/")
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create your account. Try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if(loading) {
    return(<main><h1>Loading..... </h1></main>)
  } 
  
  return ( 
    <main>
      <div className="form-container">
        <h1>Register</h1>

        <form onSubmit={handleSubmit}>

          <div className="input-group">
            <label htmlFor="username">Username</label>
            <input
            onChange={(e)=> { setUsername(e.target.value)}}
              type="text"
              id="username"
              name="username"
              placeholder="Enter username"
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
            onChange={(e)=> { setEmail(e.target.value)}}
              type="email"
              id="email"
              name="email"
              placeholder="Enter email address"
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
            onChange={(e)=> { setPassword(e.target.value)}}
              type="password"
              id="password"
              name="password"
              placeholder="Enter password"
              required
            />
          </div>

          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button primary-button" disabled={submitting}>
            {submitting ? "Creating account..." : "Register"}
          </button>
        </form>

        <p>Already have an account? <Link to={"/login"}>Login</Link></p>

      </div>
    </main>
  );
};

export default Register;
