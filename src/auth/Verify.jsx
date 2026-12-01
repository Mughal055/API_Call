import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';

const Verify = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#5b21b6" />

      {/* Decorative Card Box */}
      <View style={styles.card}>
        <View style={styles.iconBox}>
          <Text style={styles.emoji}>✉️</Text>
        </View>

        <Text style={styles.title}>Please Verify First!</Text>
        <Text style={styles.subtitle}>
          We have sent a verification link to your email. Please click the link to verify your account before logging in.
        </Text>

        {/* Go to Login Button */}
        <TouchableOpacity 
          style={styles.button} 
          onPress={() => navigation.navigate('Login')}
          activeOpacity={0.85}
        >
          <Text style={styles.buttonText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Verify;

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f3ff', 
    justifyContent: 'center', 
    alignItems: 'center',
    padding: 20 
  },
  card: {
    backgroundColor: '#ffffff',
    width: '100%',
    borderRadius: 26,
    padding: 24,
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
  },
  iconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f3e8ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emoji: { fontSize: 40 },
  title: { 
    fontSize: 24, 
    fontWeight: '800', 
    color: '#4c1d95', 
    marginBottom: 12, 
    textAlign: 'center' 
  },
  subtitle: { 
    fontSize: 15, 
    color: '#6b7280', 
    textAlign: 'center', 
    lineHeight: 22, 
    marginBottom: 30 
  },
  button: { 
    backgroundColor: '#7c3aed', 
    width: '100%', 
    height: 54, 
    borderRadius: 16, 
    justifyContent: 'center', 
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  buttonText: { 
    color: '#ffffff', 
    fontSize: 16, 
    fontWeight: '800' 
  }
});