import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Switch,
  Vibration,
  Animated,
  PanResponder,
  Dimensions,
  Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");

/* ---------------- DATA ---------------- */

const WINS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const JOKES = [
  "😂 Too many bugs in nature.",
  "🤣 Debugging is detective work.",
  "😄 If it works, don’t touch it.",
  "🤯 It worked yesterday!",
  "😅 Semicolon saved the day.",
];

/* ---------------- HELPERS ---------------- */

const getWinner = (b: (string | null)[]) => {
  for (let [a, b1, c] of WINS) {
    if (b[a] && b[a] === b[b1] && b[a] === b[c]) return b[a];
  }
  return null;
};

const isDraw = (b: (string | null)[]) => b.every(v => v);

/* ---------------- APP ---------------- */

export default function Index() {

  /* ---------- MODE ---------- */
  const [mode, setMode] = useState<"AI" | "FRIEND" | null>(null);

  /* ---------- PLAYERS ---------- */
  const [player1, setPlayer1] = useState("");
  const [player2, setPlayer2] = useState("");

  const [started, setStarted] = useState(false);

  /* ---------- SETTINGS ---------- */
  const [dark, setDark] = useState(true);
  const [vibrationOn, setVibrationOn] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  /* ---------- GAME ---------- */
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<"X" | "O">("X");
  const [status, setStatus] = useState("");
  const [score, setScore] = useState({ you: 0, ai: 0 });

  /* ---------- AI LEVEL ---------- */
  const [level, setLevel] = useState(1);

  /* ---------- REWARD ---------- */
  const [showScratch, setShowScratch] = useState(false);
  const [jokeIndex, setJokeIndex] = useState(0);

  /* ---------- WAVE ---------- */
  const waveScale = useRef(new Animated.Value(0)).current;
  const waveOpacity = useRef(new Animated.Value(0)).current;
  const waveXY = useRef({ x: 0, y: 0 }).current;

  const playWave = (x: number, y: number) => {
    waveXY.x = x;
    waveXY.y = y;
    waveScale.setValue(0);
    waveOpacity.setValue(0.6);
    Animated.parallel([
      Animated.timing(waveScale, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(waveOpacity, { toValue: 0, duration: 450, useNativeDriver: true }),
    ]).start();
  };

  /* ---------- SCRATCH ---------- */
  const scratchOpacity = useRef(new Animated.Value(1)).current;
  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: () => {
      Animated.timing(scratchOpacity, { toValue: 0, duration: 700, useNativeDriver: true }).start();
    }
  });

  const reset = () => {
    setBoard(Array(9).fill(null));
    setTurn("X");
    setStatus("");
    setShowScratch(false);
    scratchOpacity.setValue(1);
  };

  /* ---------- GAME PLAY ---------- */

  const handlePress = (i: number, x: number, y: number) => {
    if (board[i] || showScratch) return;

    playWave(x, y);

    const b = [...board];
    b[i] = turn;
    setBoard(b);

    const winner: any = getWinner(b);
    if (winner) {
      handleWin(winner);
      return;
    }

    if (isDraw(b)) {
      handleDraw();
      return;
    }

    if (mode === "FRIEND") {
      setTurn(t => t === "X" ? "O" : "X");
      setStatus(`${turn === "X" ? player2 : player1}'s Turn`);
    } else {
      setTimeout(() => playAI(b), 500);
    }
  };

  const playAI = (b: (string | null)[]) => {
    const empty = b.map((v, i) => v ? null : i).filter(v => v !== null) as number[];
    const aiIndex = empty[Math.floor(Math.random() * empty.length)];

    const cell = 300 / 3;
    const col = aiIndex % 3;
    const row = Math.floor(aiIndex / 3);
    playWave(
      width / 2 - 150 + col * cell + cell / 2,
      230 + row * cell + cell / 2
    );

    b[aiIndex] = "O";
    setBoard([...b]);

    if (getWinner(b) === "O") {
      setStatus("AI Wins 🤖");
      setScore(s => ({ ...s, ai: s.ai + 1 }));
      if (vibrationOn) Vibration.vibrate(400);
      setTimeout(reset, 1200);
    }
  };

  const handleWin = (winner: "X" | "O") => {
    const name = winner === "X" ? player1 : (mode === "FRIEND" ? player2 : "AI");
    setStatus(`${name} Wins 🎉`);

    if (winner === "X") {
      setScore(s => ({ ...s, you: s.you + 1 }));
      if (mode === "AI") setLevel(l => Math.min(l + 1, 10));
      setJokeIndex(j => j + 1);
      if (mode === "AI") setTimeout(() => setShowScratch(true), 600);
    }

    if (vibrationOn) Vibration.vibrate(500);
    if (mode === "FRIEND") setTimeout(reset, 1200);
  };

  const handleDraw = () => {
    setStatus("Draw 😐");
    if (vibrationOn) Vibration.vibrate(300);
    setTimeout(reset, 1000);
  };

  const styles = themed(dark);
  const joke = JOKES[(jokeIndex - 1 + JOKES.length) % JOKES.length];

  /* ---------- MODE SELECTION ---------- */
  if (!mode) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>TIC TAC TOE</Text>
        <TouchableOpacity style={styles.button} onPress={() => setMode("AI")}>
          <Text style={styles.buttonText}>🤖 Play with AI</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={() => setMode("FRIEND")}>
          <Text style={styles.buttonText}>👥 Play with Friend</Text>
        </TouchableOpacity>
      </View>
    );
  }

  /* ---------- NAME INPUT ---------- */
  if (!started) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Enter Player Names</Text>
        <TextInput style={styles.input}  placeholderTextColor="#999" placeholder="Player 1 (X)" value={player1} onChangeText={setPlayer1} />
        {mode === "FRIEND" && (
          <TextInput style={styles.input}  placeholderTextColor="#999" placeholder="Player 2 (O)" value={player2} onChangeText={setPlayer2} />
        )}
        <TouchableOpacity
          style={styles.button}
          onPress={() => player1 && (mode === "AI" || player2) && setStarted(true)}
        >
          <Text style={styles.buttonText}>START</Text>
        </TouchableOpacity>
      </View>
    );
  }

  /* ---------- GAME ---------- */
/* ---------- GAME ---------- */
return (
  <View style={styles.container}>
    {/* SETTINGS ICON */}
    <TouchableOpacity
      style={styles.settingsBtn}
      onPress={() => setShowSettings(true)}
    >
      <Text style={styles.settingsIcon}>⚙️</Text>
    </TouchableOpacity>

    <Text style={styles.title}>TIC TAC TOE</Text>
    <Text style={styles.text}>{status || `${player1}'s Turn`}</Text>

    {!showScratch ? (
      <View style={styles.board}>
        {board.map((v, i) => (
          <TouchableOpacity
            key={i}
            style={styles.cell}
            onPress={(e) =>
              handlePress(i, e.nativeEvent.pageX, e.nativeEvent.pageY)
            }
          >
            {v && (
              <LinearGradient
                colors={
                  v === "X"
                    ? ["#00E5FF", "#00B0FF"]
                    : ["#FFD700", "#FF9800"]
                }
                style={styles.mark}
              >
                <Text style={styles.symbol}>{v}</Text>
              </LinearGradient>
            )}
          </TouchableOpacity>
        ))}
      </View>
    ) : (
      <>
        <Text style={styles.title}>🎁 SCRATCH</Text>
        <View style={styles.scratchBox}>
          <Text style={styles.reward}>{joke}</Text>
          <Animated.View
            {...panResponder.panHandlers}
            style={[styles.cover, { opacity: scratchOpacity }]}
          >
            <Text style={styles.coverText}>SCRATCH</Text>
          </Animated.View>
        </View>
        <TouchableOpacity style={styles.button} onPress={reset}>
          <Text style={styles.buttonText}>PLAY AGAIN</Text>
        </TouchableOpacity>
      </>
    )}

    {/* SETTINGS MODAL */}
    <Modal visible={showSettings} transparent animationType="fade">
      <View style={styles.settingsOverlay}>
        <View style={styles.settingsCard}>
          <Text style={styles.settingsTitle}>Settings</Text>

          <TouchableOpacity
            style={[styles.settingButton, dark && styles.settingOn]}
            onPress={() => setDark(!dark)}
          >
            <Text style={styles.settingText}>🌙 Dark Mode</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.settingButton, vibrationOn && styles.settingOn]}
            onPress={() => setVibrationOn(!vibrationOn)}
          >
            <Text style={styles.settingText}>📳 Vibration</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.settingButton, soundOn && styles.settingOn]}
            onPress={() => setSoundOn(!soundOn)}
          >
            <Text style={styles.settingText}>🔊 Sound</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => setShowSettings(false)}
          >
            <Text style={styles.closeText}>CLOSE</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  </View>
);

}

/* ---------------- STYLES ---------------- */

const themed = (dark: boolean) => StyleSheet.create({
  container: { flex: 1, backgroundColor: dark ? "#0b0b12" : "#f5f5f5", alignItems: "center", justifyContent: "center" },
  title: { fontSize: 26, color: dark ? "#FFD700" : "#000", fontWeight: "bold", marginBottom: 10 },
  text: { color: dark ? "#aaa" : "#444", marginBottom: 10 },
 input:{
  width:260,
  padding:14,
  borderRadius:12,
  backgroundColor:"#fff",     // ✅ always white
  color:"#000",               // ✅ black text
  marginBottom:12,
  borderWidth:1,
  borderColor:"#ccc",         // ✅ clean border
},
settingsBtn: {
  position: "absolute",
  top: 40,
  right: 20,
  width: 44,
  height: 44,
  borderRadius: 22,
  backgroundColor: "#FFD700",
  alignItems: "center",
  justifyContent: "center",
  elevation: 6,
  zIndex: 10,
},

settingsIcon: {
  fontSize: 22,
},

settingsOverlay: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.6)",
  alignItems: "center",
  justifyContent: "center",
},

settingsCard: {
  width: 260,
  backgroundColor: "#fff",
  borderRadius: 16,
  padding: 16,
},

settingsTitle: {
  fontSize: 18,
  fontWeight: "bold",
  textAlign: "center",
  marginBottom: 12,
},

settingButton: {
  paddingVertical: 12,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: "#ccc",
  marginVertical: 6,
  alignItems: "center",
},

settingOn: {
  backgroundColor: "#00E5FF",
  borderColor: "#00B0FF",
},

settingText: {
  fontSize: 16,
  fontWeight: "600",
},

closeBtn: {
  marginTop: 10,
  backgroundColor: "#FFD700",
  paddingVertical: 10,
  borderRadius: 12,
  alignItems: "center",
},

closeText: {
  fontWeight: "bold",
},

  button: { backgroundColor: "#FFD700", paddingHorizontal: 40, paddingVertical: 14, borderRadius: 30, marginVertical: 8 },
  buttonText: { color: "#000", fontWeight: "bold", fontSize: 16 },
  board: { width: 300, height: 300, flexDirection: "row", flexWrap: "wrap", marginTop: 20 },
  cell: { width: "33.33%", height: "33.33%", borderWidth: 1, borderColor: dark ? "#333" : "#ccc", alignItems: "center", justifyContent: "center" },
  mark: { width: 70, height: 70, borderRadius: 35, alignItems: "center", justifyContent: "center" },
  symbol: { fontSize: 36, fontWeight: "bold", color: "#000" },
  scratchBox: { width: 280, height: 160, borderRadius: 20, backgroundColor: dark ? "#1a1a1a" : "#eee", alignItems: "center", justifyContent: "center", overflow: "hidden", marginVertical: 20 },
  reward: { color: dark ? "#fff" : "#000", fontSize: 16, textAlign: "center", padding: 20 },
  cover: { ...StyleSheet.absoluteFillObject, backgroundColor: "#777", alignItems: "center", justifyContent: "center" },
  coverText: { color: "#000", fontWeight: "bold" },
});
