import * as Location from 'expo-location';
import { Magnetometer } from 'expo-sensors';
import { doc, getDoc, setDoc } from "firebase/firestore";
import React, { useEffect, useState } from 'react';
import { Alert, Vibration } from 'react-native';
import { db } from './firebaseConfig';
import MapScreen from './MapScreen';
import MenuScreen from './MenuScreen';


const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371e3;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; 
};
const getBearing = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const arg1 = Math.sin((lon2 - lon1) * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180);
  const arg2 = Math.cos(lat1 * Math.PI / 180) * Math.sin(lat2 * Math.PI / 180) - 
               Math.sin(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.cos((lon2 - lon1) * Math.PI / 180);
  const bearing = Math.atan2(arg1, arg2) * 180 / Math.PI;
  return (bearing + 360) % 360; // Sikrer vi får et tal mellem 0 og 360
};
export default function App() {
  const [newRoutePoints, setNewRoutePoints] = useState<any[]>([]);
  const [mode, setMode] = useState<'menu' | 'admin' | 'player'>('menu');
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [routeCode, setRouteCode] = useState('');
  const [routeData, setRouteData] = useState<any>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showChallenge, setShowChallenge] = useState(false); // Controls the Sheet for players
  const [distanceToTarget, setDistanceToTarget] = useState<number | null>(null);
  const [bearingToTarget, setBearingToTarget] = useState<number>(0);
  const [heading, setHeading] = useState(0);

  useEffect(() => {
    let subscription: any;
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      subscription = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 5 },
        (loc) => setLocation(loc)
      );
    })();
    return () => subscription?.remove();
  }, []);

useEffect(() => {
  let subscription: any;
  
  // Vi opdaterer kun 10 gange i sekundet for at spare strøm
  Magnetometer.setUpdateInterval(100);

  subscription = Magnetometer.addListener((data) => {
    // Matematik der omregner rå sensor-data til grader
    let angle = Math.atan2(data.y, data.x) * (180 / Math.PI);
    angle = (angle + 360) % 360;
    setHeading(Math.round(angle));
  });

  return () => subscription?.remove();
}, []);

// Radar logic med afstand og retning
useEffect(() => {
  if (mode === 'player' && location && routeData?.checkpoints[currentIndex]) {
    const target = routeData.checkpoints[currentIndex];
    
    // 1. Beregn afstand og vinkel (bearing) til målet
    const distance = getDistance(
      location.coords.latitude, 
      location.coords.longitude, 
      target.latitude, 
      target.longitude
    );
    
    const bearing = getBearing(
      location.coords.latitude, 
      location.coords.longitude, 
      target.latitude, 
      target.longitude
    );

    // 2. Opdater states så MapScreen kan se dem
    setDistanceToTarget(distance);
    setBearingToTarget(bearing);

    // 3. Tjek om spilleren er tæt nok på (inden for 15 meter)
    if (distance < 15 && !showChallenge) {
      
      // Trigger vibration som feedback
      Vibration.vibrate(500); 

      // Håndter logik for gåder vs. direkte hop til næste punkt
      if (!target.riddle || target.riddle.trim() === "") {
        if (currentIndex === routeData.checkpoints.length - 1) {
          Alert.alert(
            "Final Destination!", 
            "You've reached the end of the route!",
            [{ text: "Finish", onPress: () => setMode('menu') }]
          );
        } else {
          Alert.alert("Reached!", "Checkpoint found! Moving to next point.");
          setCurrentIndex(prev => prev + 1);
        }
      } else {
        // Vis gåden/udfordringen hvis den findes
        setShowChallenge(true);
      }
    }
  }
}, [location, mode, routeData, currentIndex]);

  const addCheckpointToRoute = (coords: any, riddle: string, answer: string) => {
    const newPoint = {
      latitude: coords.latitude,
      longitude: coords.longitude,
      riddle: riddle || null,
      answer: answer || null
    };
    setNewRoutePoints([...newRoutePoints, newPoint]);
  };

 const onChallengeComplete = () => {
  setShowChallenge(false);
  setDistanceToTarget(null);
  // Check if this was the last checkpoint
  if (currentIndex === routeData.checkpoints.length - 1) {
    Alert.alert(
      "Congratulations!", 
      "You have completed the entire route!",
      [{ text: "Back to Menu", onPress: () => setMode('menu') }]
    );
  } else {
    // Move to the next point
    setCurrentIndex(prev => prev + 1);
    Alert.alert("Success!", "Correct answer. The next point is now visible on your map.");
  }
};

  const uploadFullRoute = async () => {
    if (newRoutePoints.length === 0) return Alert.alert("Error", "Place at least one point.");
    const code = Math.random().toString(36).substring(7).toUpperCase();
    try {
      setLoading(true);
      await setDoc(doc(db, "routes", code), { checkpoints: newRoutePoints, createdAt: new Date() });
      Alert.alert("Route Created!", `Code: ${code}`);
      setNewRoutePoints([]);
      setMode('menu');
    } catch (error) {
      Alert.alert("Error", "Save failed.");
    } finally {
      setLoading(false);
    }
  };

  const joinRoute = async () => {
    if (!routeCode) return;
    setLoading(true);
    const docRef = doc(db, "routes", routeCode.toUpperCase());
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      setRouteData(docSnap.data());
      setCurrentIndex(0);
      setMode('player');
    } else {
      Alert.alert("Error", "Invalid code!");
    }
    setLoading(false);
  };

  if (mode === 'menu') return <MenuScreen onAdminPress={() => setMode('admin')} onJoinRoute={joinRoute} routeCode={routeCode} setRouteCode={setRouteCode} loading={loading} />;

  return (
    <MapScreen 
      mode={mode}
      location={location}
      checkpoint={routeData?.checkpoints[currentIndex]}
      newRoutePoints={newRoutePoints}
      onSaveCheckpoint={addCheckpointToRoute}
      onUploadRoute={uploadFullRoute}
      showChallenge={showChallenge}
      distance={distanceToTarget}
      onCloseChallenge={() => setShowChallenge(false)}
      onChallengeComplete={onChallengeComplete}
      bearing={((bearingToTarget - heading + 90) + 360) % 360}
      onBack={() => { setMode('menu'); setRouteData(null); setNewRoutePoints([]); setDistanceToTarget(null) }}
    />
  );
}