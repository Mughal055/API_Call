import React, { useEffect, useState } from 'react'
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar
} from 'react-native'
import { AdminExist, SignApi } from '../utils/Api.Service'
import AsyncStorage from '@react-native-async-storage/async-storage'

const SignUp = ({ navigation }) => {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('') // Phone state add ki hai
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('') // Confirm password state
  const [role, setRole] = useState('student') // Default role 'student'
  const [adminExists, setadminExists] = useState(false)
  // 
  useEffect(()=>{
    const CheckAdmin =async ()=>{
      try {
        const res =await AdminExist()
        if(res.adminExists){
          setadminExists(true)
          setRole('student')
        }
      } catch (err) {
        console.log('Error checking admin:', err);
      }
    }
    CheckAdmin()
  },[])
  
  const handleSignup = async () => {
    // Validation check
    if (!name || !phone || !email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    const detail = {
      name: name,
      phone: phone, // Backend me agar phone save karna ho to yahan bhej dein
      email: email,
      password: password,
      role: role 
    }

    try {
      const result = await SignApi(detail);
      await AsyncStorage.setItem('userPhone',phone.trim())
      Alert.alert('Success', result.message || 'Account created successfully');
      navigation.navigate('Verify');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Something went wrong');
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor="#5b21b6" />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Purple header */}
        <View style={styles.header}>
          <View style={styles.circleBig} />
          <View style={styles.circleSmall} />

          <View style={styles.logoBox}>
            <Text style={styles.logoIcon}>🚀</Text>
          </View>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>GET STARTED</Text>
          </View>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Sign up to start managing your portal</Text>
        </View>

        {/* White form card */}
        <View style={styles.formContainer}>
          {!adminExists &&(
              <>
          <Text style={styles.label}>Sign up as</Text>
          <View style={styles.roleContainer}>
            
            <TouchableOpacity 
              style={[styles.roleButton, role === 'student' && styles.activeRoleButton]} 
              onPress={() => setRole('student')}
              activeOpacity={0.85}
            >
              <Text style={styles.roleEmoji}>🧑‍🎓</Text>
              <Text style={[styles.roleText, role === 'student' && styles.activeRoleText]}>Student</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.roleButton, role === 'admin' && styles.activeRoleButton]} 
              onPress={() => setRole('admin')}
              activeOpacity={0.85}
            >
              <Text style={styles.roleEmoji}>🛡️</Text>
              <Text style={[styles.roleText, role === 'admin' && styles.activeRoleText]}>Admin</Text>
            </TouchableOpacity>
          </View>

          </> ) }
          <Text style={styles.label}>Full Name</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputIcon}>👤</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              placeholderTextColor="#a1a1aa"
              value={name}
              onChangeText={setName}
            />
          </View>

          <Text style={styles.label}>Phone Number</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputIcon}>📱</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your phone number"
              placeholderTextColor="#a1a1aa"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>

          <Text style={styles.label}>Email Address</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputIcon}>✉️</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#a1a1aa"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputIcon}>🔒</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor="#a1a1aa"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <Text style={styles.label}>Confirm Password</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.inputIcon}>🔐</Text>
            <TextInput
              style={styles.input}
              placeholder="Confirm your password"
              placeholderTextColor="#a1a1aa"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
            />
          </View>
          {confirmPassword.length > 0 &&
          (password === confirmPassword ? (
            <Text style={{color:'green'}}>✓ Passwords match</Text>)
            :(<Text style={{color:'#fa0606'}}>✗ Passwords do not match</Text>))}

          <TouchableOpacity style={styles.button} onPress={handleSignup} activeOpacity={0.85}>
            <Text style={styles.buttonText}>Sign Up</Text>
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Login Navigation Text */}
          <View style={styles.loginContainer}>
            <Text style={styles.accountText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginText}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export default SignUp

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f3ff' },
  scroll: { flexGrow: 1 },

  /* Header */
  header: {
    backgroundColor: '#6d28d9',
    paddingTop: 55,
    paddingBottom: 70,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: 'hidden',
  },
  circleBig: {
    position: 'absolute',
    top: -60,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  circleSmall: {
    position: 'absolute',
    bottom: -30,
    left: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  logoBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  logoIcon: { fontSize: 30 },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  badgeText: { color: '#ffffff', fontWeight: '700', fontSize: 11, letterSpacing: 1 },
  title: { fontSize: 32, fontWeight: '800', color: '#ffffff', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#ddd6fe' },

  /* Form card */
  formContainer: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginTop: -40,
    marginBottom: 30,
    borderRadius: 26,
    padding: 22,
    elevation: 10,
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
  },
  label: { fontSize: 13, fontWeight: '700', color: '#4c1d95', marginBottom: 8 },

  /* Role switch */
  roleContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: '#f3e8ff',
    borderRadius: 16,
    padding: 5,
  },
  roleButton: {
    flex: 1,
    height: 46,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  activeRoleButton: {
    backgroundColor: '#7c3aed',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  roleEmoji: { fontSize: 16, marginRight: 6 },
  roleText: { color: '#6d28d9', fontSize: 15, fontWeight: '700' },
  activeRoleText: { color: '#ffffff' },

  /* Inputs */
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#faf5ff',
    height: 54,
    borderRadius: 14,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#e9d5ff',
  },
  inputIcon: { fontSize: 18, marginRight: 10 },
  input: { flex: 1, fontSize: 16, color: '#1f1b2e', paddingVertical: 0 },

  /* Button */
  button: {
    flexDirection: 'row',
    backgroundColor: '#7c3aed',
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
    elevation: 8,
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  buttonText: { color: '#ffffff', fontSize: 17, fontWeight: '800', letterSpacing: 0.5 },
  buttonArrow: { color: '#ffffff', fontSize: 18, fontWeight: '800', marginLeft: 8 },

  /* Divider */
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 22 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#ede9fe' },
  dividerText: { marginHorizontal: 12, color: '#a78bfa', fontSize: 12, fontWeight: '700' },

  /* Login link */
  loginContainer: { flexDirection: 'row', justifyContent: 'center' },
  accountText: { color: '#6b7280', fontSize: 15 },
  loginText: { color: '#7c3aed', fontSize: 15, fontWeight: '800' },
})