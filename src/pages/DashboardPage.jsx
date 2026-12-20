import { useCallback, useEffect, useState } from "react";
import { BookOpen, LogOut, RefreshCw, Sparkles, TrendingUp, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { fetchMyProfile } from "../api/learnerApi.js";
import ConsistencyCard from "../features/consistency/ConsistencyCard.jsx";

// Loads the signed-in learner's server-owned profile through the authenticated API.
export default function DashboardPage() {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  const loadProfile = useCallback(async (signal) => {
    setProfileLoading(true);
    setProfileError("");

    try {
      const result = await fetchMyProfile({ signal });
      if (!signal?.aborted) setProfile(result);
    } catch (error) {
      if (!signal?.aborted) {
        setProfileError(error instanceof Error ? error.message : "Unable to load your learner profile.");
      }
    } finally {
      if (!signal?.aborted) setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadProfile(controller.signal);
    return () => controller.abort();
  }, [loadProfile]);

  const handleRetry = () => loadProfile();

  return (
    <main className="learner-shell">
      <header className="learner-header">
        <Link className="brand" to="/">
          <span className="brand-mark">U</span>
          <span>UNSEEN<span className="brand-period">.</span></span>
        </Link>
        <button className="learner-signout" type="button" onClick={signOut}>
          <LogOut size={16} /> Sign out
        </button>
      </header>

      <section className="learner-welcome">
        <span className="auth-eyebrow"><span /> YOUR PERSONAL LEARNING SPACE</span>
        <h1>Welcome back<span className="brand-period">.</span></h1>
        <p>{user?.email || user?.username || "Your account"} — your learning journey is taking shape.</p>
      </section>

      <section className="learner-profile-card" aria-labelledby="profile-heading">
        <div className="learner-profile-heading">
          <div>
            <span className="auth-card-kicker">YOUR UNSEEN PROFILE</span>
            <h2 id="profile-heading">Your learning profile.</h2>
          </div>
          <span className="learner-profile-icon"><TrendingUp size={21} /></span>
        </div>

        {profileLoading ? (
          <div className="learner-profile-message" role="status">
            <span className="auth-spinner" />
            <p>Loading your learner profile…</p>
          </div>
        ) : profileError ? (
          <div className="learner-profile-error" role="alert">
            <p>{profileError}</p>
            <button className="learner-retry" type="button" onClick={handleRetry}>
              <RefreshCw size={15} /> Try again
            </button>
          </div>
        ) : profile ? (
          <>
            <p className="learner-profile-note">
              Your authenticated learner profile is connected.
              Completed learning sessions and their assessment summaries
              will appear here.
            </p>
          </>
        ) : null}
      </section>

      {!profileLoading && !profileError && profile && (
        <ConsistencyCard consistency={profile.consistency} />
      )}

      <section className="learner-empty-card">
        <div className="learner-empty-icon"><BookOpen size={25} /></div>
        <span className="auth-card-kicker">YOUR FIRST STEP</span>
        <h2>Your learning story starts here.</h2>
        <p>Tell your AI mentor what you studied, built or struggled with. It will ask focused follow-up questions, help you strengthen your understanding and create a scorecard when you finish.</p>
        <div className="learner-next-items">
          <span><Sparkles size={15} /> Explore what you learned</span>
          <span><TrendingUp size={15} /> Build real understanding</span>
        </div>
        <Link className="button button-primary learner-start-session" to="/app/learn">
          Start a learning session <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  );
}
