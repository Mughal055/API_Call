import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CourseCard from '../../component/CourseCard';
import Header from '../../component/Header';
import { EnrolledCourse } from '../../utils/Api.Service'; // ✅ API import kar li

const StudentEnrolled = ({ navigation }) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCourses = async () => {
    try {
      const id = await AsyncStorage.getItem('user_id');

      if (!id) {
        Alert.alert('Login Required', 'Firstly LogedIn!');
        setLoading(false);
        setRefreshing(false);
        return;
      }

      // ✅ Backend se enrolled courses mangwayein
      const res = await EnrolledCourse(id);
      
      // Backend response structure ke mutabiq res.data ya res.courses use karein
      const enrolledList = res.data || res.courses || [];
      setCourses(enrolledList);

    } catch (err) {
      console.log('Load Enrolled Courses Error:', err);
      setCourses([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Screen par aate hi data refresh ho
  useFocusEffect(
    useCallback(() => {
      loadCourses();
    }, []),
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadCourses();
  };

  const renderEmpty = () => (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name="school-outline" size={44} color="#7C3AED" />
      </View>
      <Text style={styles.emptyTitle}>There is no enrolled course for now</Text>
      <Text style={styles.emptyText}>
        Enrolled Courses will shown here...
      </Text>
      <TouchableOpacity
        style={styles.emptyBtn}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('Home')}>
        <Text style={styles.emptyBtnText}>Browse Courses</Text>
        <Ionicons name="arrow-forward" size={16} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F3FF" />

      <Header title="My Courses" subtitle="Your enrolled courses" showBack />

      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#7C3AED" />
        </View>
      ) : (
        <FlatList
          data={courses}
          keyExtractor={item => String(item.course_id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#7C3AED']}
              tintColor="#7C3AED"
            />
          }
          ListHeaderComponent={
            courses.length > 0 ? (
              <View style={styles.countPill}>
                <Ionicons name="book" size={16} color="#7C3AED" />
                <Text style={styles.countText}>
                  {courses.length} {courses.length === 1 ? 'Course' : 'Courses'}{' '}
                  Enrolled
                </Text>
              </View>
            ) : null
          }
          renderItem={({ item }) => (
            <CourseCard
              {...item}
              buttonText="Continue"
            />
          )}
        />
      )}
    </SafeAreaView>
  );
};

export default StudentEnrolled;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F5F3FF',
  },
  list: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 110,
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 18,
  },
  countText: {
    color: '#5B21B6',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingHorizontal: 30,
  },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F1B2E',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 8,
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7C3AED',
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 14,
    marginTop: 22,
    elevation: 5,
  },
  emptyBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    marginRight: 8,
  },
});