import { Navigate } from "react-router-dom"

/** "Pick for me" is gone. Old links land on the visitor's own plan instead. */
export default function DigestPick() {
  return <Navigate to="/my-plan" replace />
}
