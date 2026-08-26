import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { LogIn, AlertCircle, KeyRound, Database, Server, Share2, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev === 0 ? 1 : 0));
    }, 5000);
    return () => clearInterval(interval);
  }, []);
  // State for forced password change
  const [needsPasswordChange, setNeedsPasswordChange] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pendingUser, setPendingUser] = useState(null);
  const [pendingToken, setPendingToken] = useState(null);
  
  const { login, user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    // If the login page is visited (e.g. via back button), log out the user
    // We only run this on initial mount to avoid logging out right after a successful login.
    logout();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/auth/login', { username, password });
      if (response.data && response.data.token) {
        
        if (response.data.mustChangePassword) {
          // Intercept login flow
          setPendingUser({ ...response.data.user, role: response.data.role });
          setPendingToken(response.data.token);
          setNeedsPasswordChange(true);
        } else {
          // Standard login flow
          login({ ...response.data.user, role: response.data.role }, response.data.token);
          navigate('/dashboard');
        }
      }
    } catch (err) {
      if (err.response && err.response.status === 401) {
        setError('Invalid username or password');
      } else {
        setError('An error occurred during login. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Passwords don't match!");
      return;
    }
    
    setIsLoading(true);
    setError('');

    try {
      await axios.post('/api/auth/change-password', { 
        username: pendingUser.username, 
        newPassword 
      });
      // Once successfully changed, finalize login
      login(pendingUser, pendingToken);
      navigate('/dashboard');
    } catch (err) {
      setError('Failed to change password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex">
      {/* Left Side - Animated/Graphic */}
      <div className="hidden lg:flex w-1/2 bg-zinc-950 text-white relative overflow-hidden flex-col justify-center p-12 lg:p-20">
        
        {/* Slide 1: Text Based */}
        <div className={`absolute inset-0 flex flex-col justify-center p-12 lg:p-20 transition-all duration-1000 ease-in-out ${activeSlide === 0 ? 'opacity-100 translate-y-0 z-10' : 'opacity-0 -translate-y-8 z-0 pointer-events-none'}`}>
          <div className="relative max-w-lg mx-auto w-full">
            <div className="flex items-center gap-3 mb-8">
              <Database className="w-10 h-10 text-primary" style={{color: '#f97316'}} />
              <span className="text-2xl font-bold tracking-wider">MDG PLATFORM</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-extrabold mb-6 leading-tight">
              Centralize your <span style={{color: '#f97316'}}>Master Data</span>
            </h1>
            <p className="text-slate-300 text-lg mb-12">
              Manage and govern your critical business data in one unified platform for better accuracy and control.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-colors cursor-default">
                <div className="p-3 bg-blue-500/20 rounded-lg text-blue-400">
                  <Server className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold">Unified Storage</h3>
                </div>
              </div>
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-colors cursor-default">
                <div className="p-3 bg-purple-500/20 rounded-lg text-purple-400">
                  <Share2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold">Data Governance</h3>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Slide 2: Graphic Based */}
        <div className={`absolute inset-0 flex flex-col justify-center p-12 lg:p-20 transition-all duration-1000 ease-in-out ${activeSlide === 1 ? 'opacity-100 translate-y-0 z-10' : 'opacity-0 translate-y-8 z-0 pointer-events-none'}`}>
          <div className="relative max-w-lg mx-auto w-full flex flex-col items-center">
            
            <div className="flex flex-col gap-3 w-full max-w-sm mb-12">
              {/* Block 1 */}
              <div className="bg-white/5 backdrop-blur-md rounded-xl p-4 border border-white/10 flex items-center gap-4 shadow-lg shadow-orange-900/20 transition-all hover:bg-white/10">
                <div className="p-3 bg-orange-500/20 text-orange-400 rounded-lg">
                  <Database className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="h-2 w-24 bg-white/20 rounded-full mb-2"></div>
                  <div className="h-2 w-16 bg-white/10 rounded-full"></div>
                </div>
                <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center bg-green-500/10">
                   <CheckCircle2 className="w-4 h-4 text-green-400" />
                </div>
              </div>
              
              {/* Arrow down */}
              <div className="flex justify-center">
                <div className="h-6 w-0.5 bg-gradient-to-b from-white/20 to-transparent"></div>
              </div>

              {/* Block 2 */}
              <div className="bg-white/5 backdrop-blur-md rounded-xl p-4 border border-white/10 flex items-center gap-4 shadow-lg shadow-red-900/20 transition-all hover:bg-white/10">
                <div className="p-3 bg-red-500/20 text-red-400 rounded-lg">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="h-2 w-20 bg-white/20 rounded-full mb-2"></div>
                  <div className="h-2 w-28 bg-white/10 rounded-full"></div>
                </div>
                <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center bg-green-500/10">
                   <CheckCircle2 className="w-4 h-4 text-green-400" />
                </div>
              </div>

              {/* Arrow down */}
              <div className="flex justify-center">
                <div className="h-6 w-0.5 bg-gradient-to-b from-white/20 to-transparent"></div>
              </div>

              {/* Block 3 */}
              <div className="bg-white/5 backdrop-blur-md rounded-xl p-4 border border-white/10 flex items-center gap-4 shadow-lg shadow-amber-900/20 transition-all hover:bg-white/10">
                <div className="p-3 bg-amber-500/20 text-amber-400 rounded-lg">
                  <Share2 className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="h-2 w-16 bg-white/20 rounded-full mb-2"></div>
                  <div className="h-2 w-24 bg-white/10 rounded-full"></div>
                </div>
                <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center bg-green-500/10 animate-pulse">
                   <Server className="w-4 h-4 text-green-400" />
                </div>
              </div>
            </div>
            
            <h3 className="text-3xl font-bold tracking-wide mb-4 text-center">Enterprise Data Hub</h3>
            <p className="text-slate-400 text-center text-lg leading-relaxed">
              Securely connecting your organization's core systems and intelligently synchronizing master data in real-time.
            </p>
          </div>
        </div>

        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-orange-500/10 blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-red-600/10 blur-[100px] animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gradient-to-br from-transparent to-zinc-950/80 pointer-events-none"></div>
      </div>

      {/* Right Side - Forms */}
      <div className="flex-1 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative">
        {needsPasswordChange ? (
          <>
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
              <h2 className="mt-6 text-center text-3xl font-extrabold text-stone-900">
                Action Required
              </h2>
              <p className="mt-2 text-center text-sm text-stone-600">
                Please change your temporary password to continue.
              </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
              <div className="bg-white py-8 px-4 shadow-xl shadow-stone-200/50 sm:rounded-2xl sm:px-10 border border-stone-100">
                <form className="space-y-6" onSubmit={handleChangePassword}>
                  <div>
                    <label className="block text-sm font-medium text-stone-700">New Password</label>
                    <div className="mt-1">
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="appearance-none block w-full px-3 py-2 border border-stone-300 rounded-lg shadow-sm placeholder-stone-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700">Confirm Password</label>
                    <div className="mt-1">
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="appearance-none block w-full px-3 py-2 border border-stone-300 rounded-lg shadow-sm placeholder-stone-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm transition"
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="flex items-center gap-2 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                      <AlertCircle size={16} />
                      {error}
                    </div>
                  )}

                  <div>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition disabled:opacity-70 hover:shadow-lg hover:-translate-y-0.5"
                      style={{background: 'linear-gradient(90deg, #f97316, #e34234)'}}
                    >
                      {isLoading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <span className="flex items-center gap-2">
                          <KeyRound size={18} /> Update Password & Login
                        </span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
              <div className="lg:hidden flex justify-center mb-6">
                <Database className="w-12 h-12 text-primary" />
              </div>
              <h2 className="mt-6 text-center text-3xl font-extrabold text-stone-900">
                Sign in to your account
              </h2>
              <p className="mt-2 text-center text-sm text-stone-600">
                Alphaxine MDG Platform
              </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
              <div className="bg-white py-8 px-4 shadow-xl shadow-stone-200/50 sm:rounded-2xl sm:px-10 border border-stone-100">
                <form className="space-y-6" onSubmit={handleLogin}>
                  <div>
                    <label className="block text-sm font-medium text-stone-700">
                      Username
                    </label>
                    <div className="mt-1">
                      <input
                        id="username"
                        name="username"
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="appearance-none block w-full px-3 py-2 border border-stone-300 rounded-lg shadow-sm placeholder-stone-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700">
                      Password
                    </label>
                    <div className="mt-1">
                      <input
                        id="password"
                        name="password"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="appearance-none block w-full px-3 py-2 border border-stone-300 rounded-lg shadow-sm placeholder-stone-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm transition"
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="flex items-center gap-2 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                      <AlertCircle size={16} />
                      {error}
                    </div>
                  )}

                  <div>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition disabled:opacity-70 hover:shadow-lg hover:-translate-y-0.5"
                      style={{background: 'linear-gradient(90deg, #f97316, #e34234)'}}
                    >
                      {isLoading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <span className="flex items-center gap-2">
                          <LogIn size={18} /> Sign In
                        </span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
