// src/pages/index.tsx
import * as React from "react";
import { useRouter } from "next/router";
import { Box, ButtonBase, TextField, Typography } from "@mui/material";
import { ASSETS } from "@/assets/assets";
import BackgroundScene from "@/components/UI/BackgroundImage";
import { requestFullscreenSafe } from "@/utils/fullscreen";
import { login, setTeams } from "@/modules/auth/authApi";
import Snackbar from "@mui/material/Snackbar";
import { clearAllAppCache } from "@/lib/clearAllAppCache";



const TOKEN_KEY = "user_token";
const ROOM_KEY = "room_id";
const ROOM_NAME = "room_name";
export default function StartPage() {
    const router = useRouter();

    const [mode, setMode] = React.useState<"start" | "login">("start");
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [team1, setTeam1] = React.useState("");
    const [team2, setTeam2] = React.useState("");
    const [showTeams, setShowTeams] = React.useState(false);
      const [ready, setReady] = React.useState(false);
    const [errors, setErrors] = React.useState({
        email: "",
        password: "",
        team1: "",
        team2: "",
    });

    const [busy, setBusy] = React.useState(false);
    const [snack, setSnack] = React.useState<{ open: boolean; msg: string }>({
        open: false,
        msg: "",
    });

    const pressTimerRef = React.useRef<number | null>(null);
    const longPressFiredRef = React.useRef(false);

    const startLongPress = () => {
        if (busy) return;
        longPressFiredRef.current = false;

        pressTimerRef.current = window.setTimeout(() => {
            longPressFiredRef.current = true;
            clearAllAppCache();
            setSnack({ open: true, msg: "Cache cleared ✅" });

            // optional: go back to start screen clean
            setMode("start");
            setShowTeams(false);
            setEmail("");
            setPassword("");
            setTeam1("");
            setTeam2("");
        }, 3000);
    };

    const stopLongPress = () => {
        if (pressTimerRef.current) {
            window.clearTimeout(pressTimerRef.current);
            pressTimerRef.current = null;
        }
    };

    const isValidEmail = (v: string) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

    const validateLogin = () => {
        const next = { ...errors, email: "", password: "", team1: errors.team1, team2: errors.team2 };

        if (!email.trim()) next.email = "Email is required";
        else if (!isValidEmail(email)) next.email = "Enter a valid email";

        if (!password.trim()) next.password = "Password is required";
        else if (password.trim().length < 6) next.password = "Password must be at least 6 characters";

        setErrors(next);
        return !next.email && !next.password;
    };

    const validateTeams = () => {
        const t1 = team1.trim();
        const t2 = team2.trim();

        const next = { ...errors, team1: "", team2: "", email: errors.email, password: errors.password };

        if (!t1) next.team1 = "Team 1 name is required";
        else if (t1.length < 2) next.team1 = "Team 1 name is too short";

        if (!t2) next.team2 = "Team 2 name is required";
        else if (t2.length < 2) next.team2 = "Team 2 name is too short";

        if (t1 && t2 && t1.toLowerCase() === t2.toLowerCase()) {
            next.team2 = "Team names must be different";
        }

        setErrors(next);
        return !next.team1 && !next.team2;
    };

    const handleStart = async () => {
        // Fullscreen must be triggered by a user gesture (click/tap)
        await requestFullscreenSafe();

        // localStorage exists only in browser
        const token = typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;

        if (token) {
            router.push("/games");
            return;
        }

        // no token -> convert to login mode (same page)
        setMode("login");
    };

    // const handleLogin = async () => {
    //   if (!validateLogin()) return;
    //   // here you will call your login API
    //   // after success:
    //   // localStorage.setItem(TOKEN_KEY, tokenFromApi);
    //   // router.push("/game");
    //   setShowTeams(true);
    //   console.log("login", { email, password });
    // };
    React.useEffect(() => {
        if (typeof window === "undefined") return;
      
        clearAllAppCache();
      
        // optional: show snackbar
        // setSnack({ open: true, msg: "Cache cleared ✅" });
      }, []);
      
    const handleLogin = async () => {
        if (!validateLogin()) return;

        try {
            setBusy(true);

            const res = await login(email, password);

            localStorage.setItem(TOKEN_KEY, res.user_token);
            localStorage.setItem(ROOM_KEY, String(res.room_id));
            localStorage.setItem(ROOM_NAME, res.room_name);

            if (!res.teams || res.teams.length === 0) {
                setShowTeams(true);
                return;
            }

            await requestFullscreenSafe();
            router.push("/games");
        } catch (e: any) {
            console.error(e);
            setErrors((p) => ({ ...p, password: e?.message || "Login failed" }));
        } finally {
            setBusy(false);
        }
    };


    const goToGame = async () => {
        if (!validateTeams()) return;

        const token = localStorage.getItem(TOKEN_KEY);
        const roomId = Number(localStorage.getItem(ROOM_KEY));

        if (!token || !roomId) {
            setShowTeams(false);
            setMode("login");
            return;
        }

        try {
            setBusy(true);

            await setTeams(token, roomId, team1, team2);

            setShowTeams(false);
            await requestFullscreenSafe();
            router.push("/games");
        } catch (e: any) {
            console.error(e);
            setErrors((p) => ({ ...p, team2: e?.message || "Failed to save teams" }));
        } finally {
            setBusy(false);
        }
    };



    return (
        <BackgroundScene bg={ASSETS.backgrounds.start}>
            {/* Keyframes */}
            <Box
                sx={{
                    "@keyframes ballBounce": {
                        "0%": { transform: " translateY(-600px)", opacity: 0 },
                        "10%": { transform: " translateY(0px)", opacity: 1 },
                        "25%": { transform: " translateY(-180px)", opacity: 1 },
                        "40%": { transform: " translateY(0px)", opacity: 1 },
                        "55%": { transform: " translateY(-60px)", opacity: 1 },
                        "70%": { transform: " translateY(0px)", opacity: 1 },
                        "85%": { transform: " translateY(-12px)", opacity: 1 },
                        "100%": { transform: " translateY(0px)", opacity: 1 },
                    },
                    "@keyframes ballSpin": {
                        "0%": { transform: "rotate(0deg)" },
                        "100%": { transform: "rotate(540deg)" }, // 1.5 turns (more noticeable)
                    },

                    // ball goes to top-right in login mode
                    // "@keyframes ballToTopRight": {
                    //   "0%": {
                    //     opacity: 1,
                    //     transform: "translate(0px, 0px) rotate(0deg)",
                    //   },
                    //   "100%": {
                    //     opacity: 1,

                    //     // move up/right + rotate

                    //     transform: "translate(420px, -420px) rotate(360deg)",
                    //   },
                    // },
                    "@keyframes ballMoveToTopRight": {
                        "0%": {
                            top: "32%",
                            right: "calc(50% - (var(--ballW) / 2))",
                        },
                        "100%": {
                            top: "-10%",
                            right: "-10%",
                        },
                    },



                    // presenter fades out
                    "@keyframes presenterHide": {
                        "0%": { opacity: 1, transform: "translateY(0)" },
                        "100%": { opacity: 0, transform: "translateY(20px)" },
                    },

                    // football character expands to fill
                    "@keyframes characterExpand": {
                        "0%": { top: "100%", left: "0%", height: "0vh", opacity: 0 },
                        "100%": { top: "-20%", left: "-15%", height: "150vh", opacity: 1 },
                    },

                    // form drops in
                    "@keyframes formIn": {
                        "0%": { transform: "translateY(30px)", opacity: 0 },
                        "100%": { transform: "translateY(0)", opacity: 1 },
                    },
                }}
            />

            {/* Content Wrapper */}
            <Box
                sx={{
                    minHeight: "50vw",
                    height: "100vh",
                    width: "100%",
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                {/* Novo logo */}
                <Box
                    component="img"
                    src={ASSETS.icons.novo_logo}
                    alt="Novo"
                    sx={{
                        position: "absolute",
                        top: "1%",
                        transform: "translateX(-50%)",
                        height: "auto",
                        width: "6%",
                        animation: "dropIn 600ms ease-out both",

                        // display: mode === "login" ? "none" : "block",
                    }}
                />

                {/* Title */}
                <Box
                    component="img"
                    src={ASSETS.ui.title}
                    alt="THE GREAT MATCH"
                    sx={{
                        position: "absolute",
                        top: "10%",
                        px: "10%",
                        height: "auto",
                        animation: "dropIn 600ms ease-out both",
                        pointerEvents: "none",
                        zIndex: 4
                        // display: mode === "login" ? "none" : "block",
                    }}
                />

                {/* Presenter */}
                <Box
                    component="img"
                    src={ASSETS.ui.presenter}
                    alt="Presenter"
                    sx={{
                        position: "absolute",
                        left: "6%",
                        bottom: "0%",
                        width: "min(320px, 30%)",
                        height: "auto",
                        animation:
                            mode === "login"
                                ? "presenterHide 600ms ease-out both"
                                : "dropIn 650ms ease-out both",
                        animationDelay: mode === "login" ? "0ms" : "120ms",
                        pointerEvents: "none",
                    }}
                />

                {/* Football Character (login background actor) */}
                <Box
                    component="img"
                    src={ASSETS.ui.football_character}
                    alt="Football Character"
                    sx={{
                        position: "absolute",
                        left: "0%",
                        // top: "100%", // start off-screen
                        // width: "auto",
                        // height: "0vh",
                        opacity: 0,
                        // only animate when switching to login
                        animation: mode === "login" ? "characterExpand 800ms ease-out both" : "none",
                        animationDelay: mode === "login" ? "250ms" : "0ms",
                        zIndex: 1,
                        pointerEvents: "none",
                    }}
                />

                {/* Ball */}
                {/* Ball */}
                <Box
                    sx={{
                        position: "absolute",
                        top: "32%",
                        // ✅ define ball width once
                        "--ballW": "22vw",
                        width: "var(--ballW)",
                        height: "auto",
                        zIndex: 3,
                        pointerEvents: "auto",

                        // ✅ stable start anchor (centered)
                        right: "calc(50% - (var(--ballW) / 2))",

                        animation: mode === "login" ? "ballMoveToTopRight 1200ms ease-in-out both" : "none",
                        animationDelay: mode === "login" ? "850ms" : "0ms",
                    }}
                    onMouseDown={startLongPress}
                    onMouseUp={stopLongPress}
                    onMouseLeave={stopLongPress}
                    onTouchStart={startLongPress}
                    onTouchEnd={stopLongPress}
                    onTouchCancel={stopLongPress}
                >
                    <Box
                        component="img"
                        src={ASSETS.icons.ball}
                        alt="Ball"
                        sx={{
                            width: "100%",
                            height: "auto",
                            display: "block",

                            // rotate while moving
                            animation: mode === "login" ? "ballSpin 1200ms linear both" : "ballBounce 2200ms linear both",
                            animationDelay: mode === "login" ? "850ms" : "900ms",
                        }}
                    />
                </Box>




                {/* Login Form (only in login mode) */}
                {mode === "login" && (
                    <Box
                        sx={{
                            zIndex: 5,
                            width: "min(420px, 92vw)",
                            p: 3,
                            borderRadius: 3,
                            // backgroundColor: "rgba(0,0,0,0.45)",
                            backdropFilter: "blur(3px)",
                            animation: "formIn 500ms ease-out both",
                            animationDelay: "650ms",
                            display: "flex",
                            flexDirection: "column",
                            gap: 2,
                        }}
                    >
                        <Typography sx={{ color: "#fff", fontSize: 20, fontWeight: 700 }}>
                            Login
                        </Typography>

                        <TextField
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                if (errors.email) setErrors((p) => ({ ...p, email: "" }));
                            }}
                            placeholder="Email"
                            fullWidth
                            error={!!errors.email}
                            helperText={errors.email}
                            sx={{
                                "& .MuiInputBase-root": { backgroundColor: "#fff", borderRadius: 2 },
                            }}
                        />

                        <TextField
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                if (errors.password) setErrors((p) => ({ ...p, password: "" }));
                            }}
                            placeholder="Password"
                            type="password"
                            fullWidth
                            error={!!errors.password}
                            helperText={errors.password}
                            sx={{
                                "& .MuiInputBase-root": { backgroundColor: "#fff", borderRadius: 2 },
                            }}
                        />

                    </Box>
                )}

                {/* Start / Login Button */}
                <ButtonBase
                    onClick={mode === "login" ? handleLogin : handleStart}
                    sx={{
                        position: "absolute",
                        bottom: "5%",
                        borderRadius: 999,
                        animation: "dropIn 700ms ease-out both",
                        animationDelay: "260ms",
                        zIndex: 6,
                        // pointerEvents: "none", 
                    }}
                >
                    <Box
                        component="img"
                        src={mode === "login" ? ASSETS.buttons.login : ASSETS.buttons.start}
                        alt={mode === "login" ? "Login" : "Start"}
                        sx={{
                            width: "20vw",
                            minWidth: 180,
                            maxWidth: 320,
                            height: "auto",
                            display: "block",
                            pointerEvents: "none",
                        }}
                    />
                </ButtonBase>
                {showTeams && (<>
                    <Box position={"absolute"} zIndex={100} width={1} height={1} alignItems={"center"} alignContent={"center"} sx={{ backgroundColor: "rgba(0,0,0,0.45)", backdropFilter: "blur(3px)", }} >
                        <Box width={"80%"} height={"60%"} maxHeight={"550px"} bgcolor={"#fff"} p={2} m={"auto"} sx={{
                            border: "3px solid #0092BC",
                            borderRadius: 3,
                            alignContent: "center",
                            justifyContent: "center",
                            justifyItems: "center"
                        }}>
                            <Typography sx={{ fontSize: { md: "52px", xs: "30px" }, color: "#000", fontFamily: "unna", textAlign: "center" }}>Enter Team Names</Typography>
                            <Box display={"flex"} flexDirection={{ md: "row", xs: "column" }} width={"80%"} mt={5} mx={"auto"} sx={{}}>
                                <TextField
                                    value={team1}
                                    onChange={(e) => {
                                        setTeam1(e.target.value);
                                        if (errors.team1) setErrors((p) => ({ ...p, team1: "" }));
                                    }}
                                    placeholder="Team 1 Name"
                                    fullWidth
                                    error={!!errors.team1}
                                    helperText={errors.team1}
                                    sx={{
                                        "& .MuiInputBase-root": { backgroundColor: "#fff", borderRadius: 10, border: "1px solid #0092BC" },
                                    }}
                                />
                                <Box width={"10%"} height={"20px"}></Box>
                                <TextField
                                    value={team2}
                                    onChange={(e) => {
                                        setTeam2(e.target.value);
                                        if (errors.team2) setErrors((p) => ({ ...p, team2: "" }));
                                    }}
                                    placeholder="Team 2 Name"
                                    fullWidth
                                    error={!!errors.team2}
                                    helperText={errors.team2}
                                    sx={{
                                        "& .MuiInputBase-root": { backgroundColor: "#fff", borderRadius: 10, border: "1px solid #0092BC" },
                                    }}
                                />


                            </Box>
                            <Box textAlign={"center"}>
                                <ButtonBase
                                    onClick={goToGame}
                                    sx={{

                                        borderRadius: 999,
                                        // animation: "dropIn 700ms ease-out both",
                                        // animationDelay: "260ms",
                                        // zIndex: 6,

                                        mt: 10,
                                        // textAlign:"center"
                                        // width:1
                                        // pointerEvents: "none", 
                                    }}
                                >
                                    <Box
                                        component="img"
                                        src={ASSETS.buttons.confirm}
                                        alt={"Confirm"}
                                        sx={{
                                            width: "20vw",
                                            minWidth: 180,
                                            maxWidth: 260,
                                            height: "auto",
                                            display: "block",
                                            pointerEvents: "none",

                                        }}
                                    />
                                </ButtonBase>
                            </Box>
                        </Box>
                    </Box>
                </>)}
                {busy && (
                    <Box
                        sx={{
                            position: "fixed",
                            inset: 0,
                            zIndex: 99999,
                            display: "grid",
                            placeItems: "center",
                            backgroundColor: "rgba(0,0,0,0.55)",
                            backdropFilter: "blur(3px)",
                        }}
                    >
                        <Box
                            component="img"
                            src={ASSETS.ui.loading_gif}  // ✅ put your gif here
                            alt="Loading..."
                            sx={{ width: "24vw", minWidth: 160, maxWidth: 320, height: "auto" }}
                        />
                    </Box>
                )}
                <Snackbar
                    open={snack.open}
                    autoHideDuration={2000}
                    onClose={() => setSnack({ open: false, msg: "" })}
                    message={snack.msg}
                />
            </Box>
        </BackgroundScene>
    );
}
