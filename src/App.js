import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";

import NavBar from "./components/NavBar";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";
import RecommendationsPage from "./pages/RecommendationsPage";

import { ui } from "./theme";

const Shell = () => {
  const { user, loading } = useAuth();
  const [page, setPage] = useState("homepage");

  const navigate = (id) => {
    setPage(id);
  };

  // Show HomePage after successful login
  useEffect(() => {
    if (user) {
      setPage("homepage");
    }
  }, [user]);

  if (loading) {
    return <div style={ui.pageWrap}>Loading...</div>;
  }

  if (!user) {
    return <LoginPage />;
  }

  let content;

  if (page === "homepage") {
    content = <HomePage />;
  } else if (page === "profile") {
    content = <ProfilePage onNavigate={navigate} />;
  } else if (page === "roadmaps") {
    content = <RecommendationsPage onNavigate={navigate} />;
  } else {
    content = <HomePage />;
  }

  return (
    <div style={ui.shell}>
      <NavBar page={page} onNavigate={navigate} />
      {content}
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
};

export default App;