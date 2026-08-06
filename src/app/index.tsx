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

const SHIP_WIDTH = 50;
const SHIP_HEIGHT = 50;
const ASTEROID_SIZE = 40;

export default function HomeScreen() {
  const [shipX, setShipX] = useState(width / 2 - SHIP_WIDTH / 2);

  const [asteroids, setAsteroids] = useState([
    {
      id: 1,
      x: Math.random() * (width - ASTEROID_SIZE),
      y: -60,
      speed: 8,
    },
    {
      id: 2,
      x: Math.random() * (width - ASTEROID_SIZE),
      y: -220,
      speed: 10,
    },
    {
      id: 3,
      x: Math.random() * (width - ASTEROID_SIZE),
      y: -380,
      speed: 12,
    },
  ]);

  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    loadHighScore();
  }, []);

  const loadHighScore = async () => {
    try {
      const saved = await AsyncStorage.getItem("HIGH_SCORE");

      if (saved !== null) {
        setHighScore(Number(saved));
      }
    } catch (error) {
      console.log(error);
    }
  };

  const moveLeft = () => {
    if (!gameStarted || gameOver) return;

    setShipX((prev) => Math.max(0, prev - 25));
  };

  const moveRight = () => {
    if (!gameStarted || gameOver) return;

    setShipX((prev) =>
      Math.min(width - SHIP_WIDTH, prev + 25)
    );
  };

  const restartGame = async () => {
    if (score > highScore) {
      setHighScore(score);
      await AsyncStorage.setItem(
        "HIGH_SCORE",
        score.toString()
      );
    }

    setScore(0);

    setGameOver(false);

    setGameStarted(true);

    setShipX(width / 2 - SHIP_WIDTH / 2);

    setAsteroids([
      {
        id: 1,
        x: Math.random() * (width - ASTEROID_SIZE),
        y: -60,
        speed: 8,
      },
            {
        id: 2,
        x: Math.random() * (width - ASTEROID_SIZE),
        y: -220,
        speed: 10,
      },
      {
        id: 3,
        x: Math.random() * (width - ASTEROID_SIZE),
        y: -380,
        speed: 12,
      },
    ]);
  };

  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const timer = setInterval(() => {
      setAsteroids((prevAsteroids) =>
        prevAsteroids.map((asteroid) => {
          const nextY = asteroid.y + asteroid.speed;

          const shipY = height - 110;

          // Collision
          if (
            nextY + ASTEROID_SIZE >= shipY &&
            asteroid.x < shipX + SHIP_WIDTH &&
            asteroid.x + ASTEROID_SIZE > shipX
          ) {
            setGameOver(true);

            if (score > highScore) {
              setHighScore(score);

              AsyncStorage.setItem(
                "HIGH_SCORE",
                score.toString()
              );
            }

            return asteroid;
          }

          // Passed screen
          if (nextY > height) {
            setScore((s) => s + 1);

            return {
              ...asteroid,
              x: Math.random() * (width - ASTEROID_SIZE),
              y: -60,
            };
          }

          return {
            ...asteroid,
            y: nextY,
          };
        })
      );
    }, 40);

    return () => clearInterval(timer);
  }, [
    gameStarted,
    gameOver,
    shipX,
    score,
    highScore,
  ]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        🚀 Space Escape Runner
      </Text>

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
          <Text style={styles.buttonText}>
            Start Game
          </Text>
        </Pressable>
      )}
            {gameStarted && (
        <>
          {asteroids.map((asteroid) => (
            <View
              key={asteroid.id}
              style={[
                styles.asteroid,
                {
                  left: asteroid.x,
                  top: asteroid.y,
                },
              ]}
            />
          ))}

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
              <Pressable
                style={styles.controlButton}
                onPress={moveLeft}
              >
                <Text style={styles.buttonText}>
                  ⬅ Left
                </Text>
              </Pressable>

              <Pressable
                style={styles.controlButton}
                onPress={moveRight}
              >
                <Text style={styles.buttonText}>
                  Right ➡
                </Text>
              </Pressable>
            </View>
          )}
        </>
      )}

      {gameOver && (
        <View style={styles.gameOverBox}>
          <Text style={styles.gameOver}>
            💥 GAME OVER
          </Text>

          <Text style={styles.finalScore}>
            Final Score: {score}
          </Text>

          <Text style={styles.finalHighScore}>
            High Score: {highScore}
          </Text>

          <Pressable
            style={styles.startButton}
            onPress={restartGame}
          >
            <Text style={styles.buttonText}>
              Play Again
            </Text>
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
    marginTop: 5,
    fontSize: 20,
    color: "#00E5FF",
    fontWeight: "bold",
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
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },

  asteroid: {
    position: "absolute",
    width: ASTEROID_SIZE,
    height: ASTEROID_SIZE,
    borderRadius: ASTEROID_SIZE / 2,
    backgroundColor: "#888888",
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
    width: SHIP_WIDTH,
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
    elevation: 5,
  },

  gameOverBox: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.8)",
  },

  gameOver: {
    color: "#FF3B30",
    fontSize: 36,
    fontWeight: "bold",
    marginBottom: 20,
  },

  finalScore: {
    color: "#FFD166",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
  },

  finalHighScore: {
    color: "#00E5FF",
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 25,
  },
});