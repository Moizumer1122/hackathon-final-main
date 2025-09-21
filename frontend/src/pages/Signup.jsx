import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ToastContainer } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { handleError, handleSuccess } from '../utils/utils';
import 'react-toastify/dist/ReactToastify.css';
import '../Signup.css'  // <-- import the CSS file here

const Signup = () => {
  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    console.log(e.target.name, e.target.value);
    setSignupData({ ...signupData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    const { name, email, password } = signupData;
    console.log('Signup data:', signupData);
    if (!name || !email || !password) {
      return handleError('name, email and password are required');
    }
    if (name.length < 3) {
      return handleError('Name must be at least 3 characters long');
    }
    if (password.length < 6) {
      return handleError('Password must be at least 6 characters long');
    }
    try {
      const url = `http://localhost:3000/auth/signup`;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(signupData)
      });
      const result = await response.json();
      console.log('Signup response:', result);
      const { success, message, error } = result;
      if (success) {
        handleSuccess(message);
        setTimeout(() => {
          navigate('/login');
        }, 1000);
      } else if (error) {
        const details = error?.details?.[0]?.message || error?.message || 'Validation error';
        handleError(details);
      } else if (!success) {
        handleError(message || 'Signup failed');
      }
    } catch (err) {
      console.error('Signup error:', err);
      handleError('Network error or server unavailable');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-background">
        <div className="auth-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
      </div>
      
      <div className="auth-content">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">
              <span className="logo-icon">🚀</span>
              <span className="logo-text">CommunityHub</span>
            </div>
            <h1>Join Our Community</h1>
            <p>Create your account and start sharing knowledge</p>
          </div>
          
          <form className="auth-form" onSubmit={handleSignup}>
            <div className="form-group">
              <label htmlFor="username">Full Name</label>
              <input
                type="text"
                id="username"
                name="name"
                placeholder="Enter your full name"
                required
                autoFocus
                onChange={handleChange}
                value={signupData.name}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="Enter your email address"
                required
                onChange={handleChange}
                value={signupData.email}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                placeholder="Create a strong password"
                required
                onChange={handleChange}
                value={signupData.password}
              />
            </div>
            
            
                <div>
            <p>Already have an account? <Link to='/login' className="auth-link">Log in here</Link></p>
          </div>
            <button type="submit" className="auth-btn">
              Create Account
            </button>
          </form>
          
        
        </div>
      </div>
      
      <ToastContainer />
    </div>
  )
}

export default Signup;
