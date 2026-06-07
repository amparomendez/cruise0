import React, { useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';

// Static video asset import managed via the bundler pipeline (Vite / Webpack)
import videoDeFondo from './assets/mar.mp4';

/**
 * Root Application Component
 * Architecture: Implements an Identity & Access Management (IAM) flow at the routing level.
 * Features conditional rendering based on OIDC token states, an email verification security gate,
 * and an advanced responsive glassmorphism UI framework driven by Tailwind CSS.
 */
function App() {
  // Destructuring reactive states and session handlers from the Auth0 OIDC client context hook
  const { 
    loginWithRedirect, 
    logout, 
    user, 
    isAuthenticated, 
    isLoading,
    error 
  } = useAuth0();

  /**
   * ARCHITECTURE FIX #1: Selective URL Sanitization & Error Handling Boundary
   * This effect evaluates the incoming Identity Provider (IdP) error context.
   * - CRITICAL EXCEPTION: If the error is due to an unverified email, the system BYPASSES 
   * sanitization to ensure the security gate interceptor remains active and visible.
   * - FOR ALL OTHER ERRORS: It purges the query parameters and resets the browser state 
   * to mitigate OAuth 2.0 "Invalid State" runtime crashes upon manual page refreshes.
   */
  useEffect(() => {
    if (error && window.location.search.includes('error=')) {
      // Check if the URL error description explicitly demands email verification
      const isEmailValidationError = window.location.search.includes('verifyyouremail') || 
                                    window.location.search.includes('verify%20your%20email');

      // If it is NOT an email verification blocker, sanitize the URL to prevent "Invalid State" loops
      if (!isEmailValidationError) {
        window.location.replace(window.location.origin);
      }
    }
  }, [error]);

  /**
   * Action Handler: Interactive User Registration Flow
   * Programmatically forces the Auth0 Universal Login engine to display the signup interface 
   * instead of the default login screen by provisioning the 'signup' screen_hint claim.
   */
  const handleSignup = () => {
    loginWithRedirect({
      authorizationParams: {
        screen_hint: "signup",
      },
    });
  };

  /**
   * Operational State Guard: Early Return Pattern
   * Freezes UI rendering while the SDK evaluates local storage engines, processes cryptographic cookies,
   * or performs the silent JSON Web Token (JWT) verification handshake to resolve current session status.
   */
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900 text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Extracting Identity verification attributes directly from the decoded ID Token claims payload
  const isEmailVerified = user?.email_verified;

  return (
    <div className="relative min-h-screen font-sans overflow-x-hidden select-none text-white">
      
      {/* ========================================================================= */}
      {/* BACKGROUND VIDEO LAYER & LAYOUT ISOLATION                                 */}
      {/* ========================================================================= */}
      {/* Positioned in a negative z-index stack (-z-20) to guarantee isolation from interactable elements.
          Attributes are enforced to satisfy cross-browser modern mobile media autoplay engines. */}
      <video 
        autoPlay 
        loop 
        muted 
        playsInline 
        onError={() => console.error("Error loading local background video asset.")}
        className="fixed inset-0 w-full h-full object-cover -z-20"
      >
        <source src={videoDeFondo} type="video/mp4" />
        Your browser does not support embedded videos.
      </video>

      {/* Backdrop alpha-blended contrast overlay layer (-z-10) implemented to guarantee text readability compliance under WCAG accessibility guidelines */}
      <div className="fixed inset-0 bg-slate-950/30 -z-10 pointer-events-none" />

      {/* ========================================================================= */}
      {/* GLOBAL NAVIGATION LAYER                                                   */}
      {/* ========================================================================= */}
      {/* Configured with glassmorphic properties utilizing low-opacity backgrounds and real-time backdrop blur filtering */}
      <nav className="fixed top-0 left-0 w-full bg-slate-900/30 backdrop-blur-md px-6 py-4 flex justify-between items-center shadow-lg z-50 border-b border-white/10">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">🚢</span>
          <span className="text-xl font-bold tracking-wider text-blue-400">Cruise0</span>
        </div>
        
        {/* State-Driven Navigation Controller */}
        <div className="flex items-center space-x-3">
          {isAuthenticated ? (
            <button 
              onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
              className="bg-red-500/80 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition duration-200 shadow-md"
            >
              Log Out
            </button>
          ) : (
            <>
              <button 
                onClick={() => loginWithRedirect()}
                className="bg-transparent hover:bg-white/10 text-white px-4 py-2 rounded-lg font-medium transition duration-200"
              >
                Log In
              </button>
              <button 
                onClick={handleSignup}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition duration-200 shadow-md"
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </nav>

      {/* ========================================================================= */}
      {/* MAIN VIEW CONTROLLER / RECT ROUTING CONTAINER                             */}
      {/* ========================================================================= */}
      <main className="relative z-10 max-w-4xl mx-auto pt-28 pb-12 p-6 min-h-screen flex flex-col justify-center">
        
        {/* Global Identity Provider (IdP) Exception/Error Banner */}
        {error && (
          <div className="bg-red-500/20 backdrop-blur-md border-l-4 border-red-500 p-4 rounded-r-xl shadow-md mb-6 text-red-200 animate-pulse">
            <p className="font-bold">Authentication Error</p>
            <p className="text-sm">{error.message}</p>
          </div>
        )}

        {/* ========================================================================= */}
        {/* CONDITIONAL RENDERING ARCHITECTURE MATRIX                                 */}
        {/* ========================================================================= */}
        {/* State A: Unauthenticated             -> Prompts Public Welcome View
            State B: Authenticated & Unverified -> Enforces Security Verification Gate Interceptor
            State C: Authenticated & Verified   -> Resolves Protected Application Dashboard Module */}
        
        {!isAuthenticated ? (
          
          /* VIEW CONTAINER A: Public Access / Marketing Hub Landing Card */
          <div className="text-center bg-white/15 backdrop-blur-xl p-12 rounded-3xl shadow-2xl border border-white/20 max-w-2xl mx-auto transform transition duration-300">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4 tracking-tight drop-shadow-sm">
              Welcome Aboard Cruise0
            </h1>
            <p className="text-slate-200 text-lg mb-8 max-w-md mx-auto font-medium leading-relaxed drop-shadow-sm">
              Your luxury cruise experience starts here. Log in to explore exclusive itineraries and manage your bookings.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
              <button 
                onClick={() => loginWithRedirect()}
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white text-lg font-semibold px-8 py-3 rounded-xl shadow-md hover:shadow-xl transition transform hover:-translate-y-0.5"
              >
                Log In to Account
              </button>
              <button 
                onClick={handleSignup}
                className="w-full sm:w-auto bg-slate-900 hover:bg-slate-950 text-white text-lg font-semibold px-8 py-3 rounded-xl shadow-md hover:shadow-xl transition transform hover:-translate-y-0.5"
              >
                Create an Account
              </button>
            </div>
          </div>
        ) : !isEmailVerified ? (
          
          /* VIEW CONTAINER B: Security Boundary / Verification Gate Interceptor */
          /* Acts as a strict token interceptor preventing unverified profiles from making authenticated layout processing requests */
          <div className="bg-amber-500/20 backdrop-blur-md border-l-4 border-amber-500 p-8 rounded-r-2xl shadow-xl max-w-2xl mx-auto border border-amber-500/30">
            <div className="flex space-x-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <h2 className="text-xl font-bold text-amber-300 mb-2">Email Verification Required</h2>
                <p className="text-amber-200 mb-4">
                  Welcome to Cruise0, <strong>{user.name}</strong>! Before you can explore our system, you must verify your email address.
                </p>
                <div className="bg-slate-950/60 p-3 rounded-xl border border-amber-500/30 text-sm font-mono text-amber-200 mb-4 shadow-inner">
                  Pending verification for: {user.email}
                </div>
                <p className="text-sm text-amber-400">
                  Please check your inbox for a verification link and refresh this page once confirmed.
                </p>
              </div>
            </div>
          </div>
        ) : (
          
          /* VIEW CONTAINER C: Private Context / Authenticated Core Application Shell */
          <div className="bg-white/15 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/20">
            
            {/* Identity Profile Information Sub-Component */}
            <div className="flex items-center space-x-4 mb-6 pb-6 border-b border-white/10">
              <img 
                src={user.picture} 
                alt={user.name} 
                className="w-16 h-16 rounded-full border-2 border-blue-400 shadow-md"
              />
              <div>
                <h2 className="text-2xl font-bold text-white">Hello, {user.name}!</h2>
                <p className="text-emerald-400 font-semibold flex items-center text-sm mt-0.5">
                  <span className="mr-1">✅</span> Email Verified & Access Granted
                </p>
              </div>
            </div>

            <h3 className="text-lg font-bold text-slate-200 mb-3">Your Profile Session Data</h3>
            {/* Session Debugging Module: Renders raw parsed identity elements retrieved from the OIDC JSON Web Token (JWT) payload */}
            <div className="bg-slate-950/80 text-emerald-400 p-4 rounded-xl font-mono text-sm overflow-x-auto shadow-inner border border-white/5">
              <pre>{JSON.stringify(user, null, 2)}</pre>
            </div>

            {/* Custom Namespace Claim UI Hook: Resolves server-side geolocation claims dynamically computed via custom Auth0 Login Actions */}
            {/* Dynamic IP Metadata UI Block */}
            {user['https://cruise0.com/login_ip'] && (
              <div className="mt-3 p-4 bg-slate-950/40 backdrop-blur-sm border border-white/10 rounded-xl flex justify-between items-center shadow-inner">
                <span className="text-slate-300 font-medium font-mono text-xs">Network Access Token IP:</span>
                <span className="bg-slate-800 text-blue-300 px-3 py-1 rounded-lg font-bold font-mono text-xs border border-blue-500/20">
                  {user['https://cruise0.com/login_ip']}
                </span>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;