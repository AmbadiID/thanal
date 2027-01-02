const fs = require("fs");

// 1. Fix App.tsx infinite loading spinner
let appCode = fs.readFileSync("src/App.tsx", "utf8");
if (!appCode.includes("profileTimeout")) {
  appCode = appCode.replace(
    "const { profile, loading, setProfile } = useProfile(session?.user?.id);",
    "const { profile, loading, setProfile } = useProfile(session?.user?.id);\n  const [profileTimeout, setProfileTimeout] = useState(false);\n  useEffect(() => { if (!session) { setProfileTimeout(false); return; } const t = setTimeout(() => setProfileTimeout(true), 2500); return () => clearTimeout(t); }, [session]);"
  );
  appCode = appCode.replace(
    "if (!authReady || (session && loading && !profile)) return <Spinner label=\"Loading…\" />;",
    "if (!authReady || (session && loading && !profile && !profileTimeout)) return <Spinner label=\"Loading…\" />;"
  );
  fs.writeFileSync("src/App.tsx", appCode);
}

// 2. Fix LiveCallRoom.tsx ICE and Metered TURN servers
let callCode = fs.readFileSync("src/components/LiveCallRoom.tsx", "utf8");
const fixedIce = `const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: "stun:https://google.com" },
    { urls: "stun:stun.relay.metered.ca:80" },
    { urls: "turn:global.relay.metered.ca:80", username: "a673c6c4f10f41c8bf38128a", credential: "iUA26EO/trcoMlR7" },
    { urls: "turn:global.relay.metered.ca:80?transport=tcp", username: "a673c6c4f10f41c8bf38128a", credential: "iUA26EO/trcoMlR7" },
    { urls: "turn:global.relay.metered.ca:443", username: "a673c6c4f10f41c8bf38128a", credential: "iUA26EO/trcoMlR7" },
    { urls: "turns:global.relay.metered.ca:443?transport=tcp", username: "a673c6c4f10f41c8bf38128a", credential: "iUA26EO/trcoMlR7" }
  ]
};`;
callCode = callCode.replace(/const ICE_SERVERS[\s\S]*?\};/, fixedIce);
callCode = callCode.replace(/stun:https:\/\/google\.com/g, "stun:https://google.com");
fs.writeFileSync("src/components/LiveCallRoom.tsx", callCode);

console.log("SUCCESS: Both files fixed!");
