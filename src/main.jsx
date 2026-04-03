import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

import Landing from "./Landing";
import Appointments from "./Appointments";
import App from "./App";

import { signInWithGoogle } from "./firebase";

function Root() {
  const [role, setRole] = useState(null);
  const [user, setUser] = useState(null);

  // 🔵 PATIENT LOGIN
  const handlePatientLogin = async () => {
    try {
      const res = await signInWithGoogle();
      setUser(res.user);
      setRole("appointments");
    } catch (err) {
      console.error(err);
    }
  };

  // 🟢 DOCTOR LOGIN
  const handleDoctorLogin = async () => {
    try {
      const res = await signInWithGoogle();

      // 👉 OPTIONAL: restrict doctor emails
      setUser(res.user);
setRole("doctor");
    } catch (err) {
      console.error(err);
    }
  };

  // 🔁 RENDER BASED ON ROLE
  if (role === "appointments") {
    return <Appointments user={user} />;
  }

  if (role === "doctor") {
    return <App user={user} setRole={setRole} />;
  }

  return (
    <Landing
      handlePatientLogin={handlePatientLogin}
      handleDoctorLogin={handleDoctorLogin}
    />
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Root />
  </StrictMode>
);