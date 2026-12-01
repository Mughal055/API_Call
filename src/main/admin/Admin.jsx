import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  Image,
  FlatList,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Header from '../../component/Header';
import { useCourses } from '../../provider/CourseProvider';
import { 
  getStudents, 
  getAdminStats1, 
  getAdminStats2, 
  getAdminStats3 
} from '../../utils/Api.Service';

const COLORS = {
  primary: '#7C3AED',
  primaryDark: '#5B21B6',
  primaryLight: '#EDE9FE',
  bg: '#F5F3FF',
  text: '#1F1B2E',
  muted: '#6B7280',
  white: '#FFFFFF',
};

const SectionTitle = ({ title, onSeeAll }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <TouchableOpacity onPress={onSeeAll} hitSlop={8}>
      <Text style={styles.seeAll}>See all</Text>
    </TouchableOpacity>
  </View>
);

const Admin = ({ navigation }) => {
  const { loading, courses, getData } = useCourses();
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);

  // Backend se aane wale counts ke liye states
  const [totalCoursesCount, setTotalCoursesCount] = useState('0');
  const [totalStudentsCount, setTotalStudentsCount] = useState('0');
  const [totalEnrollments, setTotalEnrollments] = useState('0');

  // Dashboard ka sara data backend se fetch karne ke liye
  const fetchDashboardData = async () => {
    try {
      setStudentsLoading(true);
      
      // 1. Students list fetch karein
      const resStudents = await getStudents();
      setStudents(resStudents.data || resStudents || []);

      // 2. Total Courses count fetch karein (getAdminStats1)
      try {
        const resCourses = await getAdminStats1();
        if (resCourses) {
          // Backend se aane wale object (jaise { total: 5 } ya rows[0]) ko handle karne ke liye
          const dataObj = resCourses.data || resCourses;
          const count = typeof dataObj === 'object' ? Object.values(dataObj)[0] : dataObj;
          setTotalCoursesCount(String(count || 0));
        }
      } catch (err) {
        console.log('Stats 1 error (Courses):', err);
        setTotalCoursesCount(String(courses.length));
      }

      // 3. Total Students count fetch karein (getAdminStats2)
      try {
        const resStu = await getAdminStats2();
        if (resStu) {
          const dataObj = resStu.data || resStu;
          const count = typeof dataObj === 'object' ? Object.values(dataObj)[0] : dataObj;
          setTotalStudentsCount(String(count || 0));
        }
      } catch (err) {
        console.log('Stats 2 error (Students):', err);
        setTotalStudentsCount(String(students.length));
      }

      // 4. Total Enrollments fetch karein (getAdminStats3)
      try {
        const resEnroll = await getAdminStats3();
        if (resEnroll) {
          const dataObj = resEnroll.data || resEnroll;
          const count = typeof dataObj === 'object' ? Object.values(dataObj)[0] : dataObj;
          setTotalEnrollments(String(count || 0));
        }
      } catch (err) {
        console.log('Stats 3 error (Enrollments):', err);
      }

    } catch (err) {
      console.log('Error fetching admin dashboard data:', err);
    } finally {
      setStudentsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // 📊 Stats Array jo UI par render hoga
  const STATS = [
    { id: 'courses', label: 'Total Courses', value: totalCoursesCount, icon: 'book', tint: '#EDE9FE', color: '#7C3AED' },
    { id: 'students', label: 'Total Students', value: totalStudentsCount, icon: 'people', tint: '#DBEAFE', color: '#2563EB' },
    { id: 'enrolled', label: 'Enrollments', value: totalEnrollments, icon: 'ribbon', tint: '#DCFCE7', color: '#16A34A' },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />

      <Header title="Admin" subtitle="Dashboard overview" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}>
        
        {/* Welcome card */}
        <View style={styles.hero}>
          <View style={styles.blobBig} />
          <View style={styles.blobSmall} />
          <Text style={styles.heroHello}>Welcome back, Admin 👋</Text>
          <Text style={styles.heroText}>
            Managed here your courses and students.
          </Text>

          <View style={styles.heroActions}>
            <TouchableOpacity
              style={styles.heroBtn}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Courses')}>
              <Ionicons name="add-circle" size={18} color={COLORS.primary} />
              <Text style={styles.heroBtnText}>Add Course</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.heroBtn, styles.heroBtnGhost]}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Students')}>
              <Ionicons name="person-add" size={16} color="#fff" />
              <Text style={[styles.heroBtnText, { color: '#fff' }]}>Add Student</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {STATS.map(s => (
            <View key={s.id} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: s.tint }]}>
                <Ionicons name={s.icon} size={20} color={s.color} />
              </View>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Recent courses */}
        <SectionTitle
          title="Recent Courses"
          onSeeAll={() => navigation.navigate('Courses')}
        />
        <FlatList
          data={courses}
          onRefresh={getData}
          refreshing={loading}
          scrollEnabled={false}
          keyExtractor={(item, index) => String(item.course_id || item.id || index)}
          renderItem={({ item }) => (
            <View style={styles.courseRow}>
              <Image source={{ uri: item.thumbnail }} style={styles.courseThumb} />
              <View style={styles.courseInfo}>
                <Text style={styles.courseTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.courseMeta}>by {item.instructor}</Text>
              </View>
              <Text style={styles.coursePrice}>{item.price}</Text>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No courses available</Text>
          }
        />

        {/* Recent students */}
        <SectionTitle
          title="New Students"
          onSeeAll={() => navigation.navigate('Students')}
        />
        <View style={styles.studentsCard}>
          <FlatList
            data={students.slice(0, 5)} 
            onRefresh={fetchDashboardData}
            refreshing={studentsLoading}
            scrollEnabled={false}
            keyExtractor={(item, index) => String(item.stu_id || item.id || index)}
            renderItem={({ item, index }) => {
              const displayName = item.stu_name || item.name || 'Student';
              const displayEmail = item.email || '';

              return (
                <View
                  style={[
                    styles.studentRow,
                    index !== Math.min(students.length, 5) - 1 && styles.studentDivider,
                  ]}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{displayName.charAt(0).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.studentName}>{displayName}</Text>
                    <Text style={styles.studentEmail}>{displayEmail}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
                </View>
              );
            }}
            ListEmptyComponent={
              <Text style={[styles.emptyText, { paddingVertical: 20 }]}>No students found</Text>
            }
          />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

export default Admin;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: 16, paddingBottom: 110 },
  hero: {
    backgroundColor: COLORS.primary,
    borderRadius: 26,
    padding: 22,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
  },
  blobBig: {
    position: 'absolute',
    top: -50,
    right: -40,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  blobSmall: {
    position: 'absolute',
    bottom: -30,
    left: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  heroHello: { fontSize: 22, fontWeight: '800', color: '#fff' },
  heroText: { fontSize: 14, color: '#DDD6FE', marginTop: 6, lineHeight: 20 },
  heroActions: { flexDirection: 'row', marginTop: 18 },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 14,
    marginRight: 10,
  },
  heroBtnGhost: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  heroBtnText: {
    color: COLORS.primary,
    fontWeight: '800',
    fontSize: 13.5,
    marginLeft: 6,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 18,
  },
  statCard: {
    width: '31%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 14,
    marginBottom: 12,
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statValue: { fontSize: 18, fontWeight: '900', color: COLORS.text },
  statLabel: { fontSize: 11.5, color: COLORS.muted, marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  seeAll: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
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
  courseMeta: { fontSize: 12, color: COLORS.muted, marginTop: 3 },
  coursePrice: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  studentsCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 14,
    elevation: 2,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  studentRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13 },
  studentDivider: { borderBottomWidth: 1, borderBottomColor: '#F1EEF9' },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { color: COLORS.primary, fontWeight: '800', fontSize: 16 },
  studentName: { fontSize: 14.5, fontWeight: '700', color: COLORS.text },
  studentEmail: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  emptyText: { textAlign: 'center', color: COLORS.muted, paddingVertical: 10 },
});