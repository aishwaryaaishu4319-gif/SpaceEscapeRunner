import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

const { width, height } = Dimensions.get("window");

export default function HomeScreen() {
  const SHIP_WIDTH = 50;
  const ASTEROID_SIZE = 40;

  const [shipX, setShipX] = useState(width / 2 - SHIP_WIDTH / 2);

  const [asteroidX, setAsteroidX] = useState(
    Math.random() * (width - ASTEROID_SIZE)
  );
  const [asteroidY, setAsteroidY] = useState(-60);

  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const moveLeft = () => {
    if (!gameStarted || gameOver) return;
    setShipX((prev) => Math.max(0, prev - 25));
  };

  const moveRight = () => {
    if (!gameStarted || gameOver) return;
    setShipX((prev) => Math.min(width - SHIP_WIDTH, prev + 25));
  };

  const restartGame = async () => {
  if (score > highScore) {
    setHighScore(score);
    await AsyncStorage.setItem("HIGH_SCORE", score.toString());
  }

  setShipX(width / 2 - SHIP_WIDTH / 2);
  setAsteroidX(Math.random() * (width - ASTEROID_SIZE));
  setAsteroidY(-60);
  setScore(0);
  setGameOver(false);
  setGameStarted(true);
  };

  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const timer = setInterval(() => {
      setAsteroidY((prev) => {
        const next = prev + 8;

        if (next > height) {
          setScore((s) => s + 1);
          setAsteroidX(Math.random() * (width - ASTEROID_SIZE));
          return -60;
        }

        const shipY = height - 120;

        if (
          next + ASTEROID_SIZE > shipY &&
          asteroidX < shipX + SHIP_WIDTH &&
          asteroidX + ASTEROID_SIZE > shipX
        ) {
          setGameOver(true);
        }

        return next;
      });
    }, 40);

    return () => clearInterval(timer);
  }, [gameStarted, gameOver, asteroidX, shipX]);

  useEffect(() => {
  const loadHighScore = async () => {
    try {
      const savedScore = await AsyncStorage.getItem("HIGH_SCORE");

      if (savedScore !== null) {
        setHighScore(Number(savedScore));
      }
    } catch (error) {
      console.log(error);
    }
  };

  loadHighScore();
}, []);
useEffect(() => {
  const saveHighScore = async () => {
    if (score > highScore) {
      setHighScore(score);
      await AsyncStorage.setItem("HIGH_SCORE", score.toString());
    }
  };

  saveHighScore();
}, [score]);
    return (
    <View style={styles.container}>
      <Text style={styles.title}>🚀 Space Escape Runner</Text>
      <Text style={styles.score}>
       Score: {score}
      </Text>

    <Text style={styles.highScore}>
     High Score: {highScore}
     </Text>

      {!gameStarted && (
        <Pressable
          style={styles.startButton}
          onPress={() => setGameStarted(true)}
        >
          <Text style={styles.buttonText}>Start Game</Text>
        </Pressable>
      )}

      {gameStarted && (
        <>
          <View
            style={[
              styles.asteroid,
              {
                left: asteroidX,
                top: asteroidY,
              },
            ]}
          />

          <View
            style={[
              styles.spaceship,
              {
                left: shipX,
              },
            ]}
          >
            <View style={styles.shipTop} />
            <View style={styles.shipBody} />
          </View>

          {!gameOver && (
            <View style={styles.controls}>
              <Pressable style={styles.controlButton} onPress={moveLeft}>
                <Text style={styles.buttonText}>⬅ Left</Text>
              </Pressable>

              <Pressable style={styles.controlButton} onPress={moveRight}>
                <Text style={styles.buttonText}>Right ➡</Text>
              </Pressable>
            </View>
          )}
        </>
      )}

      {gameOver && (
  <View style={styles.gameOverBox}>
    <Text style={styles.gameOver}>💥 GAME OVER</Text>

    <Text style={styles.finalScore}>
      Score: {score}
    </Text>

    <Text style={styles.finalHighScore}>
      High Score: {highScore}
    </Text>

    <Pressable
      style={styles.startButton}
      onPress={restartGame}
    >
      <Text style={styles.buttonText}>Play Again</Text>
    </Pressable>
  </View>
)}
</View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#081229",
  },

  title: {
    marginTop: 60,
    textAlign: "center",
    fontSize: 30,
    fontWeight: "bold",
    color: "white",
  },
  score: {
  textAlign: "center",
  marginTop: 10,
  fontSize: 22,
  color: "#FFD166",
  fontWeight: "bold",
},

 highScore: {
  textAlign: "center",
  fontSize: 20,
  color: "#00E5FF",
  fontWeight: "bold",
  marginTop: 5,
},

  startButton: {
    alignSelf: "center",
    marginTop: 40,
    backgroundColor: "#3A86FF",
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
  },

  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 18,
  },

  asteroid: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#888",
  },

  spaceship: {
    position: "absolute",
    bottom: 80,
    alignItems: "center",
  },

  shipTop: {
    width: 20,
    height: 20,
    backgroundColor: "#FF595E",
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },

  shipBody: {
    width: 50,
    height: 30,
    backgroundColor: "#3A86FF",
    borderRadius: 8,
  },

  controls: {
    position: "absolute",
    bottom: 20,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-evenly",
  },

  controlButton: {
    backgroundColor: "#4361EE",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  gameOverBox: {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  justifyContent: "center",
  alignItems: "center",
  backgroundColor: "rgba(0,0,0,0.7)",
},

finalScore: {
  color: "#FFD166",
  fontSize: 24,
  fontWeight: "bold",
  marginTop: 15,
},

finalHighScore: {
  color: "#00E5FF",
  fontSize: 20,
  fontWeight: "bold",
  marginBottom: 20,
},

  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.7)",
  },

  gameOver: {
    fontSize: 36,
    color: "red",
    fontWeight: "bold",
    marginBottom: 20,
  },
});