import React, { useState } from 'react';
import { Alert, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Colors } from './theme';

interface MapProps {
  mode: 'admin' | 'player';
  location: any;
  checkpoint: any;
  newRoutePoints: any[];
  distance: number | null;
  bearing: number;
  onSaveCheckpoint: (coords: any, riddle: string, answer: string) => void;
  onUploadRoute: () => void;
  onBack: () => void;
  showChallenge?: boolean;
  onCloseChallenge?: () => void;
  onChallengeComplete?: () => void;
}

export default function MapScreen({
  mode,
  location,
  checkpoint,
  newRoutePoints,
  distance,
  bearing,
  onSaveCheckpoint,
  onUploadRoute,
  onBack,
  showChallenge,
  onCloseChallenge,
  onChallengeComplete
}: MapProps) {
  const [showAdminSheet, setShowAdminSheet] = useState(false);
  const [tempCoords, setTempCoords] = useState<any>(null);

  // Form states
  const [riddle, setRiddle] = useState('');
  const [answer, setAnswer] = useState('');
  const [playerGuess, setPlayerGuess] = useState('');

  // Handle long press to add checkpoint (Admin only)
  const handleLongPress = (e: any) => {
    if (mode === 'admin') {
      setTempCoords(e.nativeEvent.coordinate);
      setShowAdminSheet(true);
    }
  };

  // Submit new checkpoint from Admin
  const handleAdminSubmit = () => {
    onSaveCheckpoint(tempCoords, riddle, answer);
    setRiddle('');
    setAnswer('');
    setShowAdminSheet(false);
  };

  // Check player's answer to a riddle
  const handlePlayerSubmit = () => {
    const correctAnswer = checkpoint?.answer?.toLowerCase().trim();
    const currentGuess = playerGuess.toLowerCase().trim();

    if (currentGuess === correctAnswer) {
      setPlayerGuess('');
      onChallengeComplete?.();
    } else {
      Alert.alert("Wrong", "Try again!");
    }
  };

  return (
    <View style={styles.container}>
      {/* DISTANCE & DIRECTION INDICATOR (Player only) */}
      {mode === 'player' && distance !== null && (
        <View style={styles.distanceBadge}>
          <View style={[styles.arrowContainer, { transform: [{ rotate: `${bearing-90}deg` }] }]}>
            <Text style={styles.arrowIcon}>↑</Text>
          </View>
          <Text style={styles.distanceText}>
            {distance > 1000
              ? `${(distance / 1000).toFixed(1)} km`
              : `${Math.round(distance)} m`}
          </Text>
          <Text style={styles.distanceSubText}>til næste post</Text>
        </View>
      )}

      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        mapType="satellite"
        showsUserLocation={true}
        onLongPress={handleLongPress}
        initialRegion={{
          latitude: location?.coords?.latitude || 56.12,
          longitude: location?.coords?.longitude || 10.17,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }}
      >
        {/* Render markers */}
        {mode === 'player' && checkpoint && (
          <Marker
            coordinate={{ latitude: checkpoint.latitude, longitude: checkpoint.longitude }}
            title="Target"
          />
        )}
        {mode === 'admin' && newRoutePoints.map((p: any, i: number) => (
          <Marker
            key={i}
            coordinate={{ latitude: p.latitude, longitude: p.longitude }}
            pinColor="gold"
          />
        ))}
      </MapView>

      {/* ADMIN/PLAYER MODAL SHEET */}
      <Modal visible={showAdminSheet || showChallenge} animationType="slide" transparent={true}>
        <View style={styles.sheetOverlay}>
          <View style={styles.sheetContent}>
            <Text style={styles.sheetTitle}>
              {mode === 'admin' ? "Add Riddle (Optional)" : "Challenge!"}
            </Text>

            <Text style={styles.label}>
              {mode === 'admin' ? "The Riddle:" : checkpoint?.riddle}
            </Text>
            
            {mode === 'admin' ? (
              <TextInput
                style={styles.input}
                placeholder="Riddle text..."
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={riddle}
                onChangeText={setRiddle}
              />
            ) : null}

            <Text style={styles.label}>
              {mode === 'admin' ? "Correct Answer:" : "Your Answer:"}
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Answer..."
              placeholderTextColor="rgba(255,255,255,0.4)"
              value={mode === 'admin' ? answer : playerGuess}
              onChangeText={mode === 'admin' ? setAnswer : setPlayerGuess}
              autoCapitalize="none"
            />

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={mode === 'admin' ? handleAdminSubmit : handlePlayerSubmit}
            >
              <Text style={styles.saveBtnText}>Submit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => mode === 'admin' ? setShowAdminSheet(false) : onCloseChallenge?.()}
            >
              <Text style={styles.cancelText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* TOP NAVIGATION */}
      <View style={styles.overlay}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={{ color: Colors.text }}>Back</Text>
        </TouchableOpacity>
      </View>

      {/* ADMIN FINISH ACTION */}
      {mode === 'admin' && newRoutePoints.length > 0 && (
        <View style={styles.adminActionContainer}>
          <TouchableOpacity style={styles.uploadBtn} onPress={onUploadRoute}>
            <Text style={styles.uploadBtnText}>
              Finish Route ({newRoutePoints.length})
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  map: {
    width: '100%',
    height: '100%'
  },
  overlay: {
    position: 'absolute',
    top: 50,
    alignSelf: 'center',
    zIndex: 1
  },
  backBtn: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 10,
    borderRadius: 10
  },
  sheetOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)'
  },
  sheetContent: {
    backgroundColor: Colors.background,
    padding: 25,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    minHeight: 350
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 15
  },
  label: {
    color: Colors.text,
    marginBottom: 10,
    fontSize: 16
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    color: Colors.text,
    padding: 15,
    borderRadius: 10,
    marginBottom: 20
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center'
  },
  saveBtnText: {
    fontWeight: 'bold',
    color: Colors.background
  },
  cancelText: {
    color: Colors.text,
    textAlign: 'center',
    marginTop: 15,
    opacity: 0.7
  },
  adminActionContainer: {
    position: 'absolute',
    bottom: 50,
    width: '100%',
    alignItems: 'center'
  },
  uploadBtn: {
    backgroundColor: Colors.primary,
    padding: 15,
    borderRadius: 30
  },
  uploadBtnText: {
    fontWeight: 'bold',
    color: Colors.background
  },
  distanceBadge: {
    position: 'absolute',
    top: 110,
    alignSelf: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: Colors.primary,
    zIndex: 10,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  distanceText: {
    color: Colors.primary,
    fontSize: 26,
    fontWeight: 'bold',
  },
  distanceSubText: {
    color: '#fff',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 2,
  },
  arrowContainer: {
    marginBottom: 5,
  },
  arrowIcon: {
    fontSize: 40,
    color: Colors.primary,
  }
});