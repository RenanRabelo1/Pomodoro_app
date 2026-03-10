import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TouchableOpacity, View, Animated } from 'react-native';
import "./global.css";
import { useEffect, useState, useRef } from 'react'; 
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle } from 'react-native-svg';

const config = {
  Pomodoro: 0.1 * 60,
  "Short Break": 0.2 * 60,
  "Long Break": 0.1 * 60
};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function App() {
  const [time, setTime] = useState(config.Pomodoro);
  const [mode, setMode] = useState(Object.keys(config)[0]);
  const [isActive, setIsActive] = useState(false);
  const [cycles, setCycles] = useState(0);
  const [startPomodoro, setStartPomodoro] = useState();
  const [startBreak, setStartBreak] = useState(); 

  const handleModeChange = (newMode) => {
    setIsActive(false);
    if(config?.[newMode]) {
      setTime(config[newMode]);
    }
    setMode(newMode);
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes < 10 ? "0" : ""}${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  const PlayStartBreak = async() => {
    await startBreak?.setPositionAsync(0);
    await startBreak?.playAsync();
  };
  
  const PlayStartPomodoro = async() => {
    await startPomodoro?.setPositionAsync(0);
    await startPomodoro?.playAsync();
  };

  const handleEnd = () => {
    if (mode === "Pomodoro" && cycles < 3) {
      setMode("Short Break");
      setCycles(prev => prev + 1);
      setTime(config["Short Break"]);
      PlayStartBreak();
    }
    else if(mode === "Pomodoro") {
      setMode("Long Break");
      setTime(config["Long Break"]);
      setCycles(0);
      PlayStartBreak();
    } else {
      setMode("Pomodoro");
      setTime(config["Pomodoro"]);
      PlayStartPomodoro();
    }
  };

  useEffect(() => {
    let interval = null;
    if(isActive && time > 0) {
      interval = setInterval(() => {
        setTime((prev) => prev - 1);
      }, 1000);
    } else if(!isActive && time !== 0 && interval) {
      clearInterval(interval);
    }

    if (time === 0) handleEnd();
    
    return () => {
      if(interval) clearInterval(interval);
    };
  }, [time, isActive]);

  const circumference = 2 * Math.PI * 100;
  const animatedValue = useRef(new Animated.Value(0)).current;

  const strokeDashoffset = animatedValue.interpolate({
    inputRange: [0, config?.[mode]],
    outputRange: [circumference, 0],
  });

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: config?.[mode] - time,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [time]);

  return (
    <LinearGradient colors={["#141E30", "#243B55"]} style={{flex: 1}}>
      <StatusBar barStyle="light-content"/>
      <SafeAreaView className="flex-1 p-6">
        <View className="flex-row justify-between items-center my-4">
          {Object.keys(config).map((key) => (
            <TouchableOpacity 
              className={`p-2 rounded-md ${key === mode ? "bg-red-500" : "bg-gray-700"}`} 
              onPress={() => handleModeChange(key)} 
              key={key}
            >
              <Text className="text-white">{key} {key === "Pomodoro" && ` (${cycles + 1})`}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View className="relative w-[250px] h-[250px] m-auto">
          <Svg height="250" width="250">
            <AnimatedCircle
              stroke="#FF6347"
              fill="none"
              cx="125"
              cy="125"
              r="100"
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </Svg>
          <Text className="absolute top-[100px] left-[70px] text-4xl font-bold text-green-700">
            {formatTime(time)}
          </Text>
        </View>

        <View className="flex-row justify-center">
          <TouchableOpacity className="bg-green-500 p-3 rounded-md w-full" onPress={() => setIsActive(!isActive)}>
            <Text className="text-white text-center">{isActive ? "Pause" : "Play"}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}