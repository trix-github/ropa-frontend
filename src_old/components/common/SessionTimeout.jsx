import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
//import toast from 'react-hot-toast';

const SessionTimeout = ({ timeout = 10 }) => { // timeout in minutes
  const { logout } = useAuth();
  const navigate = useNavigate();
  const timeoutRef = useRef(null);
  const warningTimeoutRef = useRef(null);

  // Convert minutes to milliseconds
  const timeoutMs = timeout * 60 * 1000;
  const warningMs = (timeout - 1) * 60 * 1000; // Show warning 1 minute before

  const resetTimeout = () => {
    // Clear existing timeouts
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
    
    // Set warning timeout
    warningTimeoutRef.current = setTimeout(() => {
    //   toast.warning(`You will be logged out due to inactivity in 1 minute`, {
    //     duration: 5000,
    //     position: 'top-center',
    //   });
    console.log("You will be logged out due to inactivity in 1 minute")
    }, warningMs);
    
    // Set logout timeout
    timeoutRef.current = setTimeout(async () => {
    //   toast.error('Session expired due to inactivity');
    console.log("Session expired due to inactivity");
      await logout();
      navigate('/login');
    }, timeoutMs);
  };

  useEffect(() => {
    // Set initial timeout
    resetTimeout();
    
    // Events that indicate user activity
    const events = [
      'mousedown', 'mousemove', 'keypress', 'scroll', 
      'click', 'touchstart', 'keydown', 'wheel'
    ];
    
    const handleActivity = () => {
      resetTimeout();
    };
    
    // Add event listeners
    events.forEach(event => {
      window.addEventListener(event, handleActivity);
    });
    
    // Cleanup
    return () => {
      events.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
    };
  }, []);
  
  return null;
};

export default SessionTimeout;