import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Colors, Spacing, Typography } from './theme';

// Define the props this screen receives from App (index.tsx)
interface MenuProps {
  onAdminPress: () => void;
  onJoinRoute: () => void;
  routeCode: string;
  setRouteCode: (code: string) => void;
  loading: boolean;
}

export default function MenuScreen({ onAdminPress, onJoinRoute, routeCode, setRouteCode, loading }: MenuProps) {
  return (
    <View style={styles.container}>
      {/* Title with icon */}
      <Text style={Typography.title}>Scavenger Hunt</Text>
      
      {/* Button to enter Admin mode and create routes */}
      <TouchableOpacity style={styles.button} onPress={onAdminPress}>
        <Text style={styles.buttonText}>Create Route</Text>
      </TouchableOpacity>
      
      {/* Section to join an existing route */}
      <View style={styles.inputContainer}>
        <TextInput 
          style={styles.input} 
          placeholder="Enter Route Code" 
          placeholderTextColor={Colors.placeholder}
          onChangeText={setRouteCode}
          value={routeCode}
          autoCapitalize="characters" // Forces uppercase for easier entry
        />
        <TouchableOpacity 
          style={[styles.button, { backgroundColor: Colors.secondary }]} 
          onPress={onJoinRoute}
        >
          <Text style={styles.buttonText}>Join Route</Text>
        </TouchableOpacity>
      </View>
      
      {/* Shows a loading spinner while fetching from Firebase */}
      {loading && (
        <ActivityIndicator 
          size="large" 
          color={Colors.primary} 
          style={{ marginTop: Spacing.l }} 
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: Colors.background, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  button: { 
    backgroundColor: Colors.primary, 
    padding: Spacing.l, 
    borderRadius: 10, 
    width: '80%', 
    alignItems: 'center', 
    marginVertical: Spacing.m 
  },
  buttonText: Typography.buttonText,
  inputContainer: { 
    width: '100%', 
    alignItems: 'center', 
    marginTop: Spacing.xl 
  },
  input: { 
    backgroundColor: Colors.inputBg, 
    color: Colors.text, 
    width: '80%', 
    padding: Spacing.l, 
    borderRadius: 10, 
    marginBottom: Spacing.m, 
    textAlign: 'center' 
  },
});