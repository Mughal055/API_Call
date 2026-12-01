import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import React, { useState, useEffect, useContext } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import { launchImageLibrary } from 'react-native-image-picker';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Header from '../../component/Header';
import { AuthContext } from '../../navigation/Index';
import { updatepass, Forgot, VerifyOtp, Reset } from '../../utils/Api.Service';

const COLORS = {
  primary: '#7C3AED',
  primaryDark: '#5B21B6',
  primaryLight: '#EDE9FE',
  bg: '#F5F3FF',
  text: '#1F1B2E',
  muted: '#6B7280',
  danger: '#EF4444',
  success: '#16A34A',
};

const Field = ({ icon, label, editable = true, ...inputProps }) => (
  <View style={styles.fieldWrap}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <View style={[styles.field, !editable && styles.fieldDisabled]}>
      <Ionicons name={icon} size={19} color={COLORS.primary} />
      <TextInput
        style={styles.fieldInput}
        placeholderTextColor="#A1A1AA"
        editable={editable}
        {...inputProps}
      />
    </View>
  </View>
);

const Row = ({ icon, label, onPress, danger }) => (
  <TouchableOpacity style={styles.row} activeOpacity={0.8} onPress={onPress}>
    <View style={[styles.rowIcon, danger && { backgroundColor: '#FEE2E2' }]}>
      <Ionicons
        name={icon}
        size={20}
        color={danger ? COLORS.danger : COLORS.primary}
      />
    </View>
    <Text style={[styles.rowText, danger && { color: COLORS.danger }]}>
      {label}
    </Text>
    <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
  </TouchableOpacity>
);

const StudentSettings = () => {
  const { signOut } = useContext(AuthContext);
  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    email: '',
    role: 'student',
    image: null,
  });

  const [showPass, setShowPass] = useState(false);
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  // Forgot Password (Email -> Verify OTP -> Set New Password) Modal States
  const [showForgot, setShowForgot] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: Email, 2: Verify OTP, 3: New Password
  const [forgotEmail, setForgotEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetPass, setResetPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    loadProfile();
  }, []);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  const loadProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const role = await AsyncStorage.getItem('userRole');
      const savedPhone = await AsyncStorage.getItem('userPhone');

      if (token) {
        const decoded = jwtDecode(token);
        const userEmail = decoded.email || '';

        const imageKey = `userImage_${userEmail}`;
        const savedImage = await AsyncStorage.getItem(imageKey);

        setProfile({
          name: decoded.name || '',
          email: userEmail,
          phone: decoded.phone || savedPhone || '',
          role: role || decoded.role || 'student',
          image: savedImage || null,
        });
      }
    } catch (e) {
      console.log('Profile load error:', e);
    }
  };

  /* Profile Picture Picker (User-Specific Save) */
  const pickImage = async () => {
    const res = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.7,
      selectionLimit: 1,
    });

    if (res.didCancel) return;
    if (res.errorCode) {
      Alert.alert('Error', res.errorMessage || 'Gallery open nahi ho saki');
      return;
    }

    const uri = res.assets?.[0]?.uri;
    if (uri) {
      setProfile(prev => ({ ...prev, image: uri }));

      if (profile.email) {
        const imageKey = `userImage_${profile.email}`;
        await AsyncStorage.setItem(imageKey, uri);
      }
    }
  };

  /* Change Password */
  const closePassModal = () => {
    setShowPass(false);
    setOldPass('');
    setNewPass('');
    setConfirmPass('');
  };

  const handleChangePassword = async () => {
    if (!oldPass || !newPass || !confirmPass) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (newPass.length < 6) {
      Alert.alert('Error', 'New password kam az kam 6 characters ka ho');
      return;
    }
    if (newPass !== confirmPass) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    if (oldPass === newPass) {
      Alert.alert('Error', 'New password must be different from the current password');
      return;
    }

    setChangingPass(true);
    try {
      const role = await AsyncStorage.getItem('userRole');
      const id = await AsyncStorage.getItem('user_id');
      const detail = {
        id: id,
        role: role,
        oldPassword: oldPass,
        newPassword: newPass,
      };
      const result = await updatepass(detail);
      console.log('RESULT IS:', result);
      closePassModal();
      Alert.alert('Success', 'Password changed successfully');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Something went wrong');
    } finally {
      setChangingPass(false);
    }
  };

  /* Forgot Password: Step 1 (Forgot), Step 2 (VerifyOtp), Step 3 (Reset) */
  const openForgotModal = () => {
    setForgotEmail(profile.email || '');
    setForgotStep(1);
    setOtp('');
    setResetPass('');
    setResetConfirmPass('');
    setResendTimer(0);
    setShowForgot(true);
  };

  const closeForgotModal = () => {
    setShowForgot(false);
    setForgotStep(1);
    setForgotEmail('');
    setOtp('');
    setResetPass('');
    setResetConfirmPass('');
    setResendTimer(0);
  };

  const isValidEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const handleSendOtp = async () => {
    const cleanEmail = forgotEmail.trim().toLowerCase();
    if (!cleanEmail) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setForgotLoading(true);
    try {
      await Forgot({ email: cleanEmail });
      setForgotEmail(cleanEmail);
      setForgotStep(2);
      setResendTimer(60);
      Alert.alert('OTP Sent', `Verification code sent to ${cleanEmail}`);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const cleanOtp = otp.trim();
    if (!cleanOtp || cleanOtp.length < 4) {
      Alert.alert('Error', 'Please enter the valid OTP code');
      return;
    }

    setForgotLoading(true);
    try {
      await VerifyOtp({ email: forgotEmail, otp: cleanOtp });
      setForgotStep(3);
      Alert.alert('Verified', 'OTP verified. Now enter your new password.');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Invalid or expired OTP');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPasswordWithOtp = async () => {
    if (!resetPass || !resetConfirmPass) {
      Alert.alert('Error', 'Please enter and confirm your new password');
      return;
    }
    if (resetPass.length < 2) {
      Alert.alert('Error', 'New password ');
      return;
    }
    if (resetPass !== resetConfirmPass) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setForgotLoading(true);
    try {
      await Reset({
        email: forgotEmail,
        otp: otp.trim(),
        newPassword: resetPass,
      });
      closeForgotModal();
      Alert.alert('Success', 'Your password has been reset successfully');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Could not reset password');
    } finally {
      setForgotLoading(false);
    }
  };

  /* Logout */
  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to Logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          signOut();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />

      <Header title="Settings" subtitle="Profile and account" showProfile={false} showBack />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scroll}>

        {/* Profile Card with Image Picker */}
        <View style={styles.profileCard}>
          <View style={styles.cardBlob} />
          <TouchableOpacity activeOpacity={0.85} onPress={pickImage}>
            <View style={styles.avatar}>
              {profile.image ? (
                <Image source={{ uri: profile.image }} style={styles.avatarImg} />
              ) : (
                <Text style={styles.avatarText}>
                  {profile.name ? profile.name.charAt(0).toUpperCase() : 'S'}
                </Text>
              )}
            </View>
            <View style={styles.cameraBadge}>
              <Ionicons name="camera" size={14} color="#fff" />
            </View>
          </TouchableOpacity>

          <Text style={styles.name}>{profile.name || 'Student Name'}</Text>
          <Text style={styles.email}>{profile.email || 'student@email.com'}</Text>
          <View style={styles.roleChip}>
            <Text style={styles.roleChipText}>
              {(profile.role || 'student').toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Personal Information (Read-Only) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { marginBottom: 14 }]}>
            Personal Information
          </Text>

          <Field
            icon="person-outline"
            label="Full Name"
            value={profile.name}
            editable={false}
            placeholder="Full Name"
          />
          <Field
            icon="call-outline"
            label="Phone Number"
            value={profile.phone}
            editable={false}
            placeholder="Phone Number"
          />
          <Field
            icon="mail-outline"
            label="Email Address"
            value={profile.email}
            editable={false}
            placeholder="Email"
          />
        </View>

        {/* Account & Security */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { marginBottom: 6 }]}>Account</Text>
          <Row
            icon="key-outline"
            label="Change Password"
            onPress={() => setShowPass(true)}
          />
          <Row
            icon="help-circle-outline"
            label="Forgot Password"
            onPress={openForgotModal}
          />
          <Row
            icon="log-out-outline"
            label="Logout"
            danger
            onPress={handleLogout}
          />
        </View>
      </ScrollView>

      {/* Change Password Modal */}
      <Modal
        visible={showPass}
        transparent
        animationType="slide"
        onRequestClose={closePassModal}>
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={closePassModal}
          />
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Change Password</Text>
              <TouchableOpacity onPress={closePassModal} hitSlop={10}>
                <Ionicons name="close" size={24} color={COLORS.muted} />
              </TouchableOpacity>
            </View>

            <Field
              icon="lock-closed-outline"
              label="Current Password"
              value={oldPass}
              onChangeText={setOldPass}
              secureTextEntry
              placeholder="Enter current password"
            />
            <Field
              icon="key-outline"
              label="New Password"
              value={newPass}
              onChangeText={setNewPass}
              secureTextEntry
              placeholder="Enter new password"
            />
            <Field
              icon="shield-checkmark-outline"
              label="Confirm New Password"
              value={confirmPass}
              onChangeText={setConfirmPass}
              secureTextEntry
              placeholder="Confirm new password"
            />

            {confirmPass.length > 0 && (
              <Text
                style={[
                  styles.matchText,
                  { color: newPass === confirmPass ? COLORS.success : COLORS.danger },
                ]}>
                {newPass === confirmPass
                  ? '✓ Passwords match'
                  : '✗ Passwords do not match'}
              </Text>
            )}

            <TouchableOpacity
              style={[styles.primaryBtn, changingPass && { opacity: 0.7 }]}
              activeOpacity={0.85}
              disabled={changingPass}
              onPress={handleChangePassword}>
              {changingPass ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryBtnText}>Update Password</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Forgot Password (Email -> Verify OTP -> New Password) Modal */}
      <Modal
        visible={showForgot}
        transparent
        animationType="slide"
        onRequestClose={closeForgotModal}>
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={closeForgotModal}
          />
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <View style={styles.headerLeft}>
                {forgotStep > 1 && (
                  <TouchableOpacity
                    onPress={() => setForgotStep(prev => prev - 1)}
                    hitSlop={10}
                    style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color={COLORS.text} />
                  </TouchableOpacity>
                )}
                <Text style={styles.sheetTitle}>
                  {forgotStep === 1 && 'Forgot Password'}
                  {forgotStep === 2 && 'Verify Email OTP'}
                  {forgotStep === 3 && 'Set New Password'}
                </Text>
              </View>
              <TouchableOpacity onPress={closeForgotModal} hitSlop={10}>
                <Ionicons name="close" size={24} color={COLORS.muted} />
              </TouchableOpacity>
            </View>

            {forgotStep === 1 && (
              <>
                <Text style={styles.helperText}>
                  Enter your registered email address to receive a one-time verification code (OTP).
                </Text>
                <Field
                  icon="mail-outline"
                  label="Email Address"
                  value={forgotEmail}
                  onChangeText={setForgotEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="Enter your email"
                />
                <TouchableOpacity
                  style={[styles.primaryBtn, forgotLoading && { opacity: 0.7 }]}
                  activeOpacity={0.85}
                  disabled={forgotLoading}
                  onPress={handleSendOtp}>
                  {forgotLoading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.primaryBtnText}>Send OTP</Text>
                  )}
                </TouchableOpacity>
              </>
            )}

            {forgotStep === 2 && (
              <>
                <Text style={styles.helperText}>
                  Enter the OTP sent to <Text style={styles.boldEmail}>{forgotEmail}</Text>.
                </Text>
                <Field
                  icon="keypad-outline"
                  label="Verification OTP"
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                  maxLength={6}
                  placeholder="6-digit OTP"
                />

                <View style={styles.resendRow}>
                  <Text style={styles.resendLabel}>Didn't receive code? </Text>
                  {resendTimer > 0 ? (
                    <Text style={styles.timerText}>Resend in {resendTimer}s</Text>
                  ) : (
                    <TouchableOpacity onPress={handleSendOtp} disabled={forgotLoading}>
                      <Text style={styles.resendLink}>Resend OTP</Text>
                    </TouchableOpacity>
                  )}
                </View>

                <TouchableOpacity
                  style={[styles.primaryBtn, forgotLoading && { opacity: 0.7 }]}
                  activeOpacity={0.85}
                  disabled={forgotLoading}
                  onPress={handleVerifyOtp}>
                  {forgotLoading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.primaryBtnText}>Verify OTP</Text>
                  )}
                </TouchableOpacity>
              </>
            )}

            {forgotStep === 3 && (
              <>
                <Text style={styles.helperText}>
                  Create a strong new password for <Text style={styles.boldEmail}>{forgotEmail}</Text>.
                </Text>
                <Field
                  icon="key-outline"
                  label="New Password"
                  value={resetPass}
                  onChangeText={setResetPass}
                  secureTextEntry
                  placeholder="Enter new password"
                />
                <Field
                  icon="shield-checkmark-outline"
                  label="Confirm New Password"
                  value={resetConfirmPass}
                  onChangeText={setResetConfirmPass}
                  secureTextEntry
                  placeholder="Confirm new password"
                />

                {resetConfirmPass.length > 0 && (
                  <Text
                    style={[
                      styles.matchText,
                      {
                        color:
                          resetPass === resetConfirmPass ? COLORS.success : COLORS.danger,
                      },
                    ]}>
                    {resetPass === resetConfirmPass
                      ? '✓ Passwords match'
                      : '✗ Passwords do not match'}
                  </Text>
                )}

                <TouchableOpacity
                  style={[styles.primaryBtn, forgotLoading && { opacity: 0.7 }]}
                  activeOpacity={0.85}
                  disabled={forgotLoading}
                  onPress={handleResetPasswordWithOtp}>
                  {forgotLoading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.primaryBtnText}>Reset Password</Text>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

export default StudentSettings;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 16, paddingBottom: 110 },

  profileCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 26,
    alignItems: 'center',
    paddingVertical: 26,
    marginBottom: 18,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
  },
  cardBlob: {
    position: 'absolute',
    top: -50,
    right: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.9)',
    overflow: 'hidden',
  },
  avatarImg: { width: '100%', height: '100%' },
  avatarText: { fontSize: 38, fontWeight: '800', color: COLORS.primary },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  name: { fontSize: 21, fontWeight: '800', color: '#fff', marginTop: 14 },
  email: { fontSize: 13, color: '#DDD6FE', marginTop: 3 },
  roleChip: {
    marginTop: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
  },
  roleChipText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },

  section: {
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },

  fieldWrap: { marginBottom: 14 },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginBottom: 7,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF5FF',
    borderWidth: 1.5,
    borderColor: '#E9D5FF',
    borderRadius: 14,
    height: 52,
    paddingHorizontal: 14,
  },
  fieldDisabled: { backgroundColor: '#F4F4F5', borderColor: '#E5E7EB' },
  fieldInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    marginLeft: 10,
    paddingVertical: 0,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  rowText: { flex: 1, fontSize: 15, fontWeight: '700', color: COLORS.text },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(31,27,46,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    paddingBottom: 30,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E5E7EB',
    marginBottom: 14,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    marginRight: 10,
  },
  sheetTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  helperText: {
    color: COLORS.muted,
    marginBottom: 16,
    fontSize: 14,
    lineHeight: 20,
  },
  boldEmail: {
    color: COLORS.text,
    fontWeight: '700',
  },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 12,
    marginTop: -4,
  },
  resendLabel: {
    fontSize: 13,
    color: COLORS.muted,
  },
  timerText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.muted,
  },
  resendLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  matchText: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
    marginTop: -4,
  },
  primaryBtn: {
    height: 54,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    elevation: 6,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.35,
    shadowRadius: 9,
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});