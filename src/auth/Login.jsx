import React, { useContext, useState } from 'react'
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
import AsyncStorage from '@react-native-async-storage/async-storage'
import { LogApi } from '../utils/Api.Service'
import { AuthContext } from '../navigation/Index'

const Login = ({ navigation }) => {
  const { signIn } = useContext(AuthContext);
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('student') 

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    const detail = {
      email: email,
      password: password,
      role: role 
    }
    
    try {
      const result = await LogApi(detail);
      console.log("SERVER LOGIN RESPONSE:", result);

      // Agar server ka response nested object ki surat mein ho (maslan result.data) ya direct ho:
      const token = result.token || result.data?.token;
      const userRole = result.role || result.data?.role || role;
      const userId = result.id || result.data?.id;

      if (!token) {
        Alert.alert('Error', 'Token not received from server');
        return;
      }

      // Token, Role aur ID ko AsyncStorage mein save karein
      await AsyncStorage.setItem('userToken', token);
      await AsyncStorage.setItem('userRole', userRole);
      
      if (userId) {
        await AsyncStorage.setItem('user_id', String(userId));
      }

      Alert.alert('Success', result.message || 'Login successful');
      
      // Context ka signIn function call karein taake app khud ba khud navigate ho jaye
      await signIn(token, userRole);

    } catch (err) {
      console.log("LOGIN ERROR CATCH:", err);
      const errorMsg = err.response?.data?.message || err.message || 'Something went wrong';
      Alert.alert('Error', errorMsg);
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
            <Text style={styles.logoIcon}>🎓</Text>
          </View>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>WELCOME BACK</Text>
          </View>
          <Text style={styles.title}>Let's Sign You In</Text>
          <Text style={styles.subtitle}>Access your courses and portal easily</Text>
        </View>

        {/* White form card */}
        <View style={styles.formContainer}>
          <Text style={styles.label}>Login as</Text>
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

          <TouchableOpacity style={styles.button} onPress={handleLogin} activeOpacity={0.85}>
            <Text style={styles.buttonText}>Login</Text>
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.signupContainer}>
            <Text style={styles.accountText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
              <Text style={styles.signupText}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export default Login

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f3ff' },
  scroll: { flexGrow: 1 },

  /* Header */
  header: {
    backgroundColor: '#6d28d9',
    paddingTop: 60,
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
    height: 56,
    borderRadius: 14,
    paddingHorizontal: 16,
    marginBottom: 18,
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
  buttonText: { color: '#ffffff', fontSize: 17, fontWeight: '800' },
  buttonArrow: { color: '#ffffff', fontSize: 18, fontWeight: '800', marginLeft: 8 },

  /* Divider */
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 22 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#ede9fe' },
  dividerText: { marginHorizontal: 12, color: '#a78bfa', fontSize: 12, fontWeight: '700' },

  /* Signup */
  signupContainer: { flexDirection: 'row', justifyContent: 'center' },
  accountText: { color: '#6b7280', fontSize: 15 },
  signupText: { color: '#7c3aed', fontSize: 15, fontWeight: '800' },
})