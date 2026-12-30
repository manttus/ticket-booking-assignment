import { useEffect, useState } from "react";

export default function App() {
  const [status, setStatus] = useState("checking...");

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) =>
        setStatus(
          data.ok
            ? () => {
                return "connected";
              }
            : () => {
                console.log(data);
                return "error";
              },
        ),
      )
      .catch(() => setStatus("error"));
  }, []);

  return <h1>API: {status}</h1>;
}
