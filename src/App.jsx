
import { useState } from "react";

import Login from "./pages/login/Login";
import MainLayout from "./layout/MainLayout";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  if (!isAuthenticated) {
    return <Login onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return <MainLayout />;
}

export default App;
