import { useEffect } from "react";
import { useUserStore } from "./stores/userStore";
import "./app.scss";

export default function App(props: any) {
  const checkAuth = useUserStore((s) => s.checkAuth);

  useEffect(() => {
    checkAuth();
  }, []);

  return props.children;
}
