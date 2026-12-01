import {
  View,
  Text,
  TextInput,
  StyleSheet,
  StatusBar,
  FlatList,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Header from '../../component/Header';
import { DeleteStu, newStu, getStudents } from '../../utils/Api.Service'; // getStudents yahan import kiya

const COLORS = {
  primary: '#7C3AED',
  primaryDark: '#5B21B6',
  primaryLight: '#EDE9FE',
  bg: '#F5F3FF',
  text: '#1F1B2E',
  muted: '#6B7280',
  danger: '#EF4444',
};

const EMPTY_FORM = { name: '', phone: '', email: '', password: '' };

const Field = ({ icon, label, ...inputProps }) => (
  <View style={styles.fieldWrap}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <View style={styles.field}>
      <Ionicons name={icon} size={19} color={COLORS.primary} />
      <TextInput
        style={styles.fieldInput}
        placeholderTextColor="#A1A1AA"
        {...inputProps}
      />
    </View>
  </View>
);

const Sheet = ({ visible, onClose, title, children }) => (
  <Modal
    visible={visible}
    transparent
    animationType="slide"
    onRequestClose={onClose}>
    <KeyboardAvoidingView
      style={styles.backdrop}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TouchableOpacity
        style={StyleSheet.absoluteFill}
        activeOpacity={1}
        onPress={onClose}
      />
      <View style={styles.sheet}>
        <View style={styles.sheetHandle} />
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>{title}</Text>
          <TouchableOpacity onPress={onClose} hitSlop={10}>
            <Ionicons name="close" size={24} color={COLORS.muted} />
          </TouchableOpacity>
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  </Modal>
);

const AdminStudents = ({ navigation }) => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const setField = key => value => setForm(f => ({ ...f, [key]: value }));

  const closeAdd = () => {
    setShowAdd(false);
    setForm(EMPTY_FORM);
  };

  // ✅ Simple fetch function jo useEffect aur refresh par chalega
  const loadStudents = async () => {
    try {
      setLoading(true);
      const res = await getStudents();
      // Backend se jo data array ki surat mein aaye ga wo yahan set ho ga
      setStudents(res.data || res);
    } catch (err) {
      console.log('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleAdd = async () => {
    const { name, phone, email, password } = form;

    if (!name.trim() || !phone.trim() || !email.trim() || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      password: password,
      role: 'student',
    };

    try {
      await newStu(payload);
      loadStudents(); // ✅ Naya student add hone ke baad list automatically refresh ho jaye gi
      closeAdd();
      Alert.alert('Success', 'Student added successfully!');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Something went wrong');
    }
  };

  const handleDelete = item => {
    const studentId = item.stu_id || item.id;

    Alert.alert('Delete Student', `Are You Sure Want to to delete ${item.stu_name || item.name} ?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await DeleteStu(studentId);
            loadStudents(); // ✅ Delete hone ke baad list refresh ho jaye gi
            Alert.alert('Success', 'Student deleted successfully!');
          } catch (err) {
            Alert.alert('Error', err.response?.data?.message || 'Something went wrong');
          }
        },
      },
    ]);
  };

  const filtered = (students || []).filter(s =>
    `${s.stu_name || s.name || ''} ${s.email || ''} ${s.stu_phone || s.phone || ''}`.toLowerCase().includes(search.toLowerCase()),
  );

  const renderItem = ({ item }) => {
    const displayName = item.stu_name || item.name || 'Student';
    const displayEmail = item.email || '';
    const displayPhone = item.stu_phone || item.phone || '';

    return (
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{displayName.charAt(0).toUpperCase()}</Text>
        </View>

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {displayName}
          </Text>
          <View style={styles.line}>
            <Ionicons name="mail-outline" size={13} color={COLORS.muted} />
            <Text style={styles.lineText} numberOfLines={1}>
              {displayEmail}
            </Text>
          </View>
          <View style={styles.line}>
            <Ionicons name="call-outline" size={13} color={COLORS.muted} />
            <Text style={styles.lineText}>{displayPhone}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.deleteBtn}
          activeOpacity={0.8}
          onPress={() => handleDelete(item)}>
          <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />

      <Header
        title="Students"
        subtitle="Registered students ki list"
        showBack
        onBackPress={() => navigation.navigate('Home')}
      />

      {/* Search */}
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={19} color="#9CA3AF" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, email or phone..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color="#9CA3AF" />
          </TouchableOpacity>
        ) : null}
      </View>

      <FlatList
        data={filtered}
        onRefresh={loadStudents} // Pull to refresh
        refreshing={loading}
        keyExtractor={(item, index) => String(item.stu_id || item.id || index)}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.countPill}>
            <Ionicons name="people" size={15} color={COLORS.primary} />
            <Text style={styles.countText}>
              {filtered.length} {filtered.length === 1 ? 'Student' : 'Students'}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="people-outline" size={40} color={COLORS.primary} />
            </View>
            <Text style={styles.emptyTitle}>Koi student nahi mila</Text>
            <Text style={styles.emptyText}>
              Neeche "Add Student" se naya student add karein.
            </Text>
          </View>
        }
      />

      {/* Floating add button */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => setShowAdd(true)}>
        <Ionicons name="person-add" size={18} color="#fff" />
        <Text style={styles.fabText}>Add Student</Text>
      </TouchableOpacity>

      {/* Add student sheet */}
      <Sheet visible={showAdd} onClose={closeAdd} title="Add New Student">
        <Field
          icon="person-outline"
          label="Full Name"
          placeholder="Enter full name"
          value={form.name}
          onChangeText={setField('name')}
        />
        <Field
          icon="call-outline"
          label="Phone Number"
          placeholder="Enter phone number"
          keyboardType="phone-pad"
          value={form.phone}
          onChangeText={setField('phone')}
        />
        <Field
          icon="mail-outline"
          label="Email Address"
          placeholder="Enter email"
          keyboardType="email-address"
          autoCapitalize="none"
          value={form.email}
          onChangeText={setField('email')}
        />
        <Field
          icon="lock-closed-outline"
          label="Password"
          placeholder="Minimum 6 characters"
          secureTextEntry
          value={form.password}
          onChangeText={setField('password')}
        />

        <TouchableOpacity
          style={styles.primaryBtn}
          activeOpacity={0.85}
          onPress={handleAdd}>
          <Ionicons name="person-add-outline" size={19} color="#fff" />
          <Text style={styles.primaryBtnText}>Add Student</Text>
        </TouchableOpacity>
      </Sheet>
    </SafeAreaView>
  );
};

export default AdminStudents;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 4,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 16,
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    marginLeft: 10,
    paddingVertical: 0,
  },
  list: { padding: 16, paddingBottom: 170 },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    marginBottom: 14,
  },
  countText: {
    color: COLORS.primaryDark,
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 14,
    marginBottom: 12,
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  avatarText: { fontSize: 22, fontWeight: '800', color: COLORS.primary },
  info: { flex: 1, marginHorizontal: 12 },
  name: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  line: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  lineText: { fontSize: 12.5, color: COLORS.muted, marginLeft: 6, flexShrink: 1 },
  deleteBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { alignItems: 'center', paddingTop: 50, paddingHorizontal: 30 },
  emptyIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    zIndex: 1,
    justifyContent: 'center',
    marginBottom: 18,
  },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  emptyText: { fontSize: 13.5, color: COLORS.muted, textAlign: 'center', marginTop: 6 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 92,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 30,
    elevation: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  fabText: { color: '#fff', fontWeight: '800', fontSize: 15, marginLeft: 8 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(31,27,46,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    paddingBottom: 26,
    maxHeight: '92%',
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
  sheetTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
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
  fieldInput: {
    flex: 1,
    fontSize: 14.5,
    color: COLORS.text,
    marginLeft: 10,
    paddingVertical: 0,
  },
  primaryBtn: {
    flexDirection: 'row',
    height: 54,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    elevation: 6,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.35,
    shadowRadius: 9,
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '800', marginLeft: 8 },
});