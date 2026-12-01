import {
  View,
  Text,
  Image,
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
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Header from '../../component/Header';
import { useCourses } from '../../provider/CourseProvider';
import { DeleteCourse, newCourse } from '../../utils/Api.Service';

const COLORS = {
  primary: '#7C3AED',
  primaryDark: '#5B21B6',
  primaryLight: '#EDE9FE',
  bg: '#F5F3FF',
  text: '#1F1B2E',
  muted: '#6B7280',
  danger: '#EF4444',
};

const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

const EMPTY_FORM = {
  title: '',
  instructor: '',
  description: '',
  video: '',
  price: '',
  oldPrice: '',
  duration: '',
  lessons: '',
  rating: '',
  reviews: '',
  level: 'BEGINNER',
};

const money = n => 'Rs ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/* ---------- Small reusable components ---------- */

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

/* ---------- Main screen ---------- */

const AdminCourses = ({ navigation }) => {
  const { loading, courses, getData } = useCourses();
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const setField = key => value => setForm(f => ({ ...f, [key]: value }));

  const closeAdd = () => {
    setShowAdd(false);
    setForm(EMPTY_FORM);
  };

  const handleAdd = async () => {
    const videoUrl = form.video.trim();

    if (!form.title.trim() || !form.instructor.trim() || !form.price.trim()) {
      Alert.alert('Validation Error', 'Title, instructor, and price are required.');
      return;
    }
    if (!videoUrl) {
      Alert.alert('Validation Error', 'Please enter a valid YouTube link.');
      return;
    }

    const data = {
      title: form.title.trim(),
      instructor: form.instructor.trim(),
      description: form.description.trim(),
      videoId: videoUrl,
      price: money(form.price.replace(/\D/g, '')),
      oldPrice: form.oldPrice ? money(form.oldPrice.replace(/\D/g, '')) : '',
      rating: Number(form.rating) || 0.0,
      reviews: form.reviews.trim() || '0',
      duration: form.duration.trim(),
      lessons: Number(form.lessons) || 0,
      level: form.level,
    };

    try {
      await newCourse(data);
      getData(); // Server se fresh data fetch karein
      closeAdd();
      Alert.alert('Success', 'Course added successfully!');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Something went wrong while adding the course.');
    }
  };

  const handleDelete = item => {
    const courseId = item.course_id || item.id;
    Alert.alert('Delete Course', `Are you sure you want to delete "${item.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            // 1. Database se delete karega
            await DeleteCourse(courseId);
            
            // 2. Server se fresh data fetch karega (local state filter nahi hogi)
            getData(); 
            
            Alert.alert('Success', 'Course deleted successfully!');
          } catch (err) {
            Alert.alert('Error', err.response?.data?.message || 'Something went wrong while deleting the course.');
          }
        },
      },
    ]);
  };

  // ✅ Search ke liye filtered list yahan define kar di gayi hai
  const filtered = (courses || []).filter(c =>
    `${c.title || ''} ${c.instructor || ''}`.toLowerCase().includes(search.toLowerCase()),
  );

  const renderItem = ({ item }) => (
    <View style={styles.courseRow}>
      {/* Backend se direct item.thumbnail arahi hai */}
      <Image source={{ uri: item.thumbnail }} style={styles.courseThumb} />
      <View style={styles.courseInfo}>
        <Text style={styles.courseTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.courseMeta}>by {item.instructor}</Text>
        {item.price ? <Text style={styles.coursePriceInline}>{item.price}</Text> : null}
      </View>

      <TouchableOpacity
        style={styles.deleteBtn}
        activeOpacity={0.8}
        onPress={() => handleDelete(item)}>
        <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />

      <Header
        title="Courses Management"
        subtitle="Manage all platform courses"
        showBack
        onBackPress={() => navigation.navigate('Home')}
      />

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={19} color="#9CA3AF" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search courses..."
          placeholderTextColor="#A1A1AA"
          value={search}
          onChangeText={setSearch}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color="#9CA3AF" />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Courses FlatList */}
      <FlatList
        data={filtered}
        onRefresh={getData}
        refreshing={loading}
        keyExtractor={(item, index) => String(item.course_id || item.id || index)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.countPill}>
            <Ionicons name="book" size={15} color={COLORS.primary} />
            <Text style={styles.countText}>
              {filtered.length} {filtered.length === 1 ? 'Course' : 'Courses'} Found
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="book-outline" size={40} color={COLORS.primary} />
            </View>
            <Text style={styles.emptyTitle}>No courses found</Text>
            <Text style={styles.emptyText}>
              Tap the "+" button below to add a new course.
            </Text>
          </View>
        }
        renderItem={renderItem}
      />

      {/* Floating add button */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => setShowAdd(true)}>
        <Ionicons name="add" size={22} color="#fff" />
        <Text style={styles.fabText}>Add Course</Text>
      </TouchableOpacity>

      {/* Add course sheet modal */}
      <Sheet visible={showAdd} onClose={closeAdd} title="Add New Course">
        <Field
          icon="text-outline"
          label="Course Title"
          placeholder="e.g. React Native Complete Course"
          value={form.title}
          onChangeText={setField('title')}
        />
        <Field
          icon="person-outline"
          label="Instructor"
          placeholder="Instructor name"
          value={form.instructor}
          onChangeText={setField('instructor')}
        />
        <Field
          icon="logo-youtube"
          label="YouTube Link"
          placeholder="https://www.youtube.com/watch?v=..."
          autoCapitalize="none"
          value={form.video}
          onChangeText={setField('video')}
        />

        <View style={styles.twoCol}>
          <View style={styles.col}>
            <Field
              icon="cash-outline"
              label="Price"
              placeholder="2999"
              keyboardType="number-pad"
              value={form.price}
              onChangeText={setField('price')}
            />
          </View>
          <View style={styles.col}>
            <Field
              icon="pricetag-outline"
              label="Old Price"
              placeholder="5999"
              keyboardType="number-pad"
              value={form.oldPrice}
              onChangeText={setField('oldPrice')}
            />
          </View>
        </View>

        <View style={styles.twoCol}>
          <View style={styles.col}>
            <Field
              icon="time-outline"
              label="Duration"
              placeholder="18h 30m"
              value={form.duration}
              onChangeText={setField('duration')}
            />
          </View>
          <View style={styles.col}>
            <Field
              icon="videocam-outline"
              label="Lessons"
              placeholder="120"
              keyboardType="number-pad"
              value={form.lessons}
              onChangeText={setField('lessons')}
            />
          </View>
        </View>

        {/* Rating and Reviews Fields */}
        <View style={styles.twoCol}>
          <View style={styles.col}>
            <Field
              icon="star-outline"
              label="Rating"
              placeholder="4.8"
              keyboardType="decimal-pad"
              value={form.rating}
              onChangeText={setField('rating')}
            />
          </View>
          <View style={styles.col}>
            <Field
              icon="chatbubbles-outline"
              label="Reviews Count"
              placeholder="12.4K"
              value={form.reviews}
              onChangeText={setField('reviews')}
            />
          </View>
        </View>

        <Text style={styles.fieldLabel}>Level</Text>
        <View style={styles.levelRow}>
          {LEVELS.map(l => (
            <TouchableOpacity
              key={l}
              style={[styles.levelChip, form.level === l && styles.levelChipActive]}
              activeOpacity={0.85}
              onPress={() => setField('level')(l)}>
              <Text
                style={[
                  styles.levelChipText,
                  form.level === l && styles.levelChipTextActive,
                ]}>
                {l}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.fieldWrap, { marginTop: 14 }]}>
          <Text style={styles.fieldLabel}>Description</Text>
          <View style={[styles.field, styles.fieldMulti]}>
            <TextInput
              style={[styles.fieldInput, styles.multiInput]}
              placeholder="Write course description here..."
              placeholderTextColor="#A1A1AA"
              multiline
              textAlignVertical="top"
              value={form.description}
              onChangeText={setField('description')}
            />
          </View>
        </View>

        <TouchableOpacity
          style={styles.primaryBtn}
          activeOpacity={0.85}
          onPress={handleAdd}>
          <Ionicons name="add-circle-outline" size={20} color="#fff" />
          <Text style={styles.primaryBtnText}>Add Course</Text>
        </TouchableOpacity>
      </Sheet>
    </SafeAreaView>
  );
};

export default AdminCourses;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 8,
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
  list: { padding: 16, paddingBottom: 120 },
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
  courseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 10,
    marginBottom: 10,
    elevation: 2,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  courseThumb: {
    width: 74,
    height: 56,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
  },
  courseInfo: { flex: 1, marginHorizontal: 12 },
  courseTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  courseMeta: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  coursePriceInline: { fontSize: 13, fontWeight: '800', color: COLORS.primary, marginTop: 2 },
  deleteBtn: {
    width: 38,
    height: 38,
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
    justifyContent: 'center',
    marginBottom: 18,
  },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  emptyText: { fontSize: 13.5, color: COLORS.muted, textAlign: 'center', marginTop: 6 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 84,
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
  fabText: { color: '#fff', fontWeight: '800', fontSize: 15, marginLeft: 6 },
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
    height: 50,
    paddingHorizontal: 14,
  },
  fieldMulti: { height: 100, alignItems: 'flex-start', paddingTop: 10 },
  fieldInput: {
    flex: 1,
    fontSize: 14.5,
    color: COLORS.text,
    marginLeft: 10,
    paddingVertical: 0,
  },
  multiInput: { marginLeft: 0, height: '100%' },
  twoCol: { flexDirection: 'row' },
  col: { flex: 1, marginRight: 8 },
  levelRow: { flexDirection: 'row', flexWrap: 'wrap' },
  levelChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    marginRight: 8,
    marginBottom: 8,
  },
  levelChipActive: { backgroundColor: COLORS.primary },
  levelChipText: { fontSize: 12, fontWeight: '800', color: COLORS.primaryDark },
  levelChipTextActive: { color: '#fff' },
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