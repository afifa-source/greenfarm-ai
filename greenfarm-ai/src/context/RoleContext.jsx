import React, { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "gf_role";
export const ROLES = ["farmer", "officer"];
const RoleContext = createContext(null);

function readStoredRole() {
  if (typeof window === "undefined") return "farmer";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return ROLES.includes(stored) ? stored : "farmer";
}

export function RoleProvider({ children }) {
  const [role, setRoleState] = useState(readStoredRole);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, role);
  }, [role]);

  return (
    <RoleContext.Provider value={{ role, setRole: setRoleState }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within a RoleProvider");
  return ctx;
}
