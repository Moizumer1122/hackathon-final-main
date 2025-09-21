import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const Home = () => {
    const navigate = useNavigate();
    
    useEffect(() => {
        // Redirect to feed page after login
        navigate('/feed');
    }, [navigate]);

    return null; // This component just redirects
}

export default Home
