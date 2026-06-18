import React, { useState, useContext } from "react";
import { AppContext } from "../context/AppContext";
import { Lock, User, School, AlertCircle, ArrowRight } from "lucide-react";

export const LoginView = () => {
  const { login } = useContext(AppContext);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isShaking, setIsShaking] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password) return;

    setIsLoading(true);
    setError("");

    // Simulate standard security token verification delay
    setTimeout(() => {
      const success = login(username.trim(), password);
      setIsLoading(false);
      
      if (!success) {
        setError("Invalid administrative credentials. Please try again.");
        setIsShaking(true);
        // Reset shake after animation duration
        setTimeout(() => setIsShaking(false), 500);
      }
    }, 1000);
  };

  return (
    <div className="login-container">

      <div className={`login-card ${isShaking ? "shake-anim" : ""}`}>
        <div className="login-header">
          <div className="login-logo-box">
            <School size={32} />
          </div>
          <h2>Aegis Academy</h2>
          <p>Administrative Board Management System</p>
        </div>

        {error && (
          <div className="login-error-badge">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Admin Username</label>
            <div className="login-input-wrapper">
              <User size={18} className="login-input-icon" />
              <input 
                type="text" 
                className="text-input" 
                placeholder="Enter username..." 
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: "20px" }}>
            <label>Security Password</label>
            <div className="login-input-wrapper">
              <Lock size={18} className="login-input-icon" />
              <input 
                type="password" 
                className="text-input" 
                placeholder="Enter password..." 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary login-btn"
            disabled={isLoading || !username.trim() || !password}
            style={{ width: "100%", marginTop: "30px", height: "48px" }}
          >
            {isLoading ? (
              <div className="spinner"></div>
            ) : (
              <>
                <span>Secure Sign In</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginView;
