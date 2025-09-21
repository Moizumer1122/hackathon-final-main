import React, { useState, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify';
import { handleError, handleSuccess } from '../utils/utils';
import { AuthContext } from '../App';
import '../Login.css'
import { useEffect } from 'react';
function Login() {
    const { updateAuthState } = useContext(AuthContext);
    const [loginInfo, setLoginInfo] = useState({
        email: '',
        password: ''
    })

    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        console.log(name, value);
        const copyLoginInfo = { ...loginInfo };
        copyLoginInfo[name] = value;
        setLoginInfo(copyLoginInfo);
    }

    const handleLogin = async (e) => {
        e.preventDefault();
        const { email, password } = loginInfo;
        if (!email || !password) {
            return handleError('email and password are required')
        }
        try {
            const url = `http://localhost:3000/auth/login`;
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(loginInfo)
            });
            const result = await response.json();
               const { success, message, jwtToken, name, error } = result;
if (success) {
                handleSuccess(message);
                localStorage.setItem('token', jwtToken);
                localStorage.setItem('loggedInUser', name);
                updateAuthState(true);
                setTimeout(() => {
                    navigate('/feed')
                }, 1000)
            } else if (error) {
                const details = error?.details[0].message;
                handleError(details);
            } else if (!success) {
                handleError(message);
            }
            console.log(result);
        } catch (err) {
            handleError(err);
        }
    }
// Example: after successful login
// useEffect(() => {
//   const token = localStorage.getItem('token');
//   const user = localStorage.getItem('user');

//   if (token && user) {
//     setAuth({ token, user: JSON.parse(user) }); // set your auth context or global state
//   }
// }, []);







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
                        <h1>Welcome Back</h1>
                        <p>Sign in to continue your journey</p>
                    </div>
                    
                    <form className="auth-form" onSubmit={handleLogin}>
                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>
                            <input
                                id="email"
                                onChange={handleChange}
                                type="email"
                                name="email"
                                placeholder="Enter your email address"
                                value={loginInfo.email}
                                required
                            />
                        </div>
                        
                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                onChange={handleChange}
                                type="password"
                                name="password"
                                placeholder="Enter your password"
                                value={loginInfo.password}
                                required
                            />
                        </div>
                        
                        <button
                            type="submit"
                            className="auth-btn"
                            disabled={!loginInfo.email || !loginInfo.password}
                        >
                            Log in
                        </button>
                    </form>
                    
                    <div className="auth-footer">
                        <p>Don't have an account? <Link to="/signup" className="auth-link">Sign up here</Link></p>
                    </div>
                </div>
            </div>
            
            <ToastContainer />
        </div>
    )
}

export default Login
